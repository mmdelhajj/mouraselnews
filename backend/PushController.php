<?php

namespace App\Controllers;

use CodeIgniter\Controller;
use Config\Database;

/**
 * Firebase Cloud Messaging (HTTP v1) sender for the Mourasel News app.
 * Service account JSON expected at /home/mouraselnews/fcm-service-account.json
 * (outside public_html). Added 2026-06-17.
 */
class PushController extends Controller
{
    private $saPath = '/home/mouraselnews/fcm-service-account.json';

    private function b64url($d) { return rtrim(strtr(base64_encode($d), '+/', '-_'), '='); }

    private function serviceAccount()
    {
        if (!is_file($this->saPath)) return null;
        $sa = json_decode((string) file_get_contents($this->saPath), true);
        return (!empty($sa['client_email']) && !empty($sa['private_key']) && !empty($sa['project_id'])) ? $sa : null;
    }

    private function accessToken($sa)
    {
        $cacheFile = WRITEPATH . 'cache/fcm_token.json';
        if (is_file($cacheFile)) {
            $c = json_decode((string) file_get_contents($cacheFile), true);
            if (!empty($c['exp']) && $c['exp'] > time() + 90) return $c['token'];
        }
        $now = time();
        $jwt = $this->b64url(json_encode(['alg' => 'RS256', 'typ' => 'JWT'])) . '.' .
               $this->b64url(json_encode([
                   'iss' => $sa['client_email'],
                   'scope' => 'https://www.googleapis.com/auth/firebase.messaging',
                   'aud' => 'https://oauth2.googleapis.com/token',
                   'iat' => $now, 'exp' => $now + 3600,
               ]));
        $sig = '';
        openssl_sign($jwt, $sig, $sa['private_key'], 'sha256WithRSAEncryption');
        $jwt .= '.' . $this->b64url($sig);

        $ch = curl_init('https://oauth2.googleapis.com/token');
        curl_setopt_array($ch, [
            CURLOPT_POST => true, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 15,
            CURLOPT_POSTFIELDS => http_build_query([
                'grant_type' => 'urn:ietf:params:oauth:grant-type:jwt-bearer', 'assertion' => $jwt,
            ]),
        ]);
        $res = json_decode((string) curl_exec($ch), true);
        curl_close($ch);
        if (empty($res['access_token'])) return null;
        @file_put_contents($cacheFile, json_encode(['token' => $res['access_token'], 'exp' => $now + ($res['expires_in'] ?? 3600)]));
        return $res['access_token'];
    }

    // Send one notification to a list of device tokens. Returns count delivered.
    public function send(array $tokens, $title, $body, array $data = [])
    {
        $sa = $this->serviceAccount();
        if (!$sa) return 0;
        $access = $this->accessToken($sa);
        if (!$access) return 0;
        $url = 'https://fcm.googleapis.com/v1/projects/' . $sa['project_id'] . '/messages:send';
        $db = Database::connect();
        $sent = 0;
        foreach ($tokens as $t) {
            $payload = ['message' => [
                'token' => $t,
                'notification' => ['title' => $title, 'body' => $body],
                'data' => array_map('strval', $data),
                'android' => ['priority' => 'high', 'notification' => ['sound' => 'default', 'channel_id' => 'breaking']],
                'apns' => ['payload' => ['aps' => ['sound' => 'default']]],
            ]];
            $ch = curl_init($url);
            curl_setopt_array($ch, [
                CURLOPT_POST => true, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 15,
                CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $access, 'Content-Type: application/json'],
                CURLOPT_POSTFIELDS => json_encode($payload),
            ]);
            $r = curl_exec($ch);
            $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
            curl_close($ch);
            if ($code == 200) $sent++;
            elseif (in_array($code, [400, 403, 404])) $db->table('app_device_tokens')->where('token', $t)->update(['enabled' => 0]);
        }
        return $sent;
    }

    // Cron: push any new breaking posts not yet sent. Hit periodically.
    public function sendBreaking()
    {
        $db = Database::connect();
        $posts = $db->query("SELECT id, title FROM posts
            WHERE is_breaking = 1 AND status = 1 AND visibility = 1 AND is_scheduled = 0
              AND created_at >= (NOW() - INTERVAL 24 HOUR)
              AND id NOT IN (SELECT post_id FROM app_pushed_posts)
            ORDER BY created_at ASC LIMIT 5")->getResult();
        $tokens = array_map(fn($r) => $r->token, $db->table('app_device_tokens')->where('enabled', 1)->get()->getResult());
        $total = 0;
        foreach ($posts as $p) {
            if (!empty($tokens)) $total += $this->send($tokens, 'عاجل', $p->title, ['postId' => (string) $p->id]);
            $db->table('app_pushed_posts')->insert(['post_id' => $p->id, 'pushed_at' => date('Y-m-d H:i:s')]);
        }
        return $this->response->setJSON(['posts' => count($posts), 'devices' => count($tokens), 'delivered' => $total]);
    }
}
