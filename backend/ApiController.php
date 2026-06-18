<?php

namespace App\Controllers;

use App\Models\CategoryModel;
use App\Models\PostModel;

/**
 * Read-only JSON API for the Mourasel News mobile app. Additive. (2026-06-17)
 */
class ApiController extends BaseController
{
    protected $catModel;
    protected $pModel;
    protected $perPage = 15;

    public function initController(\CodeIgniter\HTTP\RequestInterface $request, \CodeIgniter\HTTP\ResponseInterface $response, \Psr\Log\LoggerInterface $logger)
    {
        parent::initController($request, $response, $logger);
        $this->catModel = new CategoryModel();
        $this->pModel   = new PostModel();
    }

    private function json($data)
    {
        return $this->response
            ->setHeader('Access-Control-Allow-Origin', '*')
            ->setHeader('Cache-Control', 'public, max-age=120')
            ->setJSON($data);
    }
    private function langId() { return isset($this->activeLang->id) ? $this->activeLang->id : 1; }
    private function page() { $p = (int)($this->request->getGet('page') ?? 1); return $p < 1 ? 1 : $p; }

    public function ping() { return $this->json(['ok' => true]); }

    public function categories()
    {
        // Only categories the admin marked active for the menu (show_on_menu = 1),
        // matching the website navigation. Excludes hidden/draft categories.
        $cats = $this->catModel->getCategoriesByLang($this->langId());
        $cats = array_values(array_filter($cats, function ($c) {
            return isset($c->show_on_menu) && (int) $c->show_on_menu === 1;
        }));
        return $this->json(['success' => true, 'data' => $cats]);
    }

    public function latest()
    {
        $page = $this->page(); $offset = ($page - 1) * $this->perPage;
        $posts = $this->pModel->getPostsPaginated($this->perPage, $offset);
        return $this->json(['success' => true, 'page' => $page, 'data' => $posts]);
    }

    public function breaking()
    {
        return $this->json(['success' => true, 'data' => $this->pModel->getBreakingNews()]);
    }

    public function category($slug)
    {
        $cat = $this->catModel->getCategoryBySlug($slug);
        if (!$cat) return $this->json(['success' => false, 'message' => 'Category not found', 'data' => []]);
        $page = $this->page(); $offset = ($page - 1) * $this->perPage;
        $posts = $this->pModel->getPostsByCategoryPaginated($cat->id, $this->categories, $this->perPage, $offset);
        return $this->json(['success' => true, 'category' => $cat, 'page' => $page, 'data' => $posts]);
    }

    public function post($slug)
    {
        $post = $this->pModel->getPostBySlug($slug);
        if (!$post) return $this->json(['success' => false, 'message' => 'Post not found']);
        $related = [];
        try {
            if (isset($post->category_id)) {
                $related = $this->pModel->getRelatedPosts($post->category_id, $post->id, $this->categories);
            }
        } catch (\Throwable $e) {
            $related = [];
        }
        return $this->json(['success' => true, 'data' => $post, 'related' => $related]);
    }

    public function search()
    {
        $q = trim((string)$this->request->getGet('q'));
        if ($q === '') return $this->json(['success' => true, 'data' => []]);
        $page = $this->page(); $offset = ($page - 1) * $this->perPage;
        $posts = $this->pModel->getSearchPostsPaginated($q, 0, $this->perPage, $offset);
        return $this->json(['success' => true, 'q' => $q, 'page' => $page, 'data' => $posts]);
    }

    // Register / refresh a device push token from the mobile app.
    public function registerToken()
    {
        $token = trim((string) ($this->request->getPost('token') ?? $this->request->getJsonVar('token') ?? ''));
        $platform = (string) ($this->request->getPost('platform') ?? $this->request->getJsonVar('platform') ?? '');
        if ($token === '') return $this->json(['success' => false, 'message' => 'token required']);
        $db = \Config\Database::connect();
        $now = date('Y-m-d H:i:s');
        $exists = $db->table('app_device_tokens')->where('token', $token)->get()->getRow();
        if ($exists) {
            $db->table('app_device_tokens')->where('token', $token)->update(['platform' => $platform, 'enabled' => 1, 'updated_at' => $now]);
        } else {
            $db->table('app_device_tokens')->insert(['token' => $token, 'platform' => $platform, 'enabled' => 1, 'created_at' => $now, 'updated_at' => $now]);
        }
        return $this->json(['success' => true]);
    }

    // Approved comments for a post (newest first).
    public function comments($postId)
    {
        $db = \Config\Database::connect();
        $rows = $db->table('comments')
            ->select('id, parent_id, name, comment, created_at, like_count')
            ->where('post_id', (int) $postId)
            ->where('status', 1)
            ->orderBy('created_at', 'DESC')
            ->limit(100)
            ->get()->getResult();
        return $this->json(['success' => true, 'count' => count($rows), 'data' => $rows]);
    }

    // Submit a comment from the app (respects the site's approval setting).
    public function submitComment()
    {
        $r = $this->request;
        $postId  = (int) ($r->getPost('post_id') ?? $r->getJsonVar('post_id') ?? 0);
        $parent  = (int) ($r->getPost('parent_id') ?? $r->getJsonVar('parent_id') ?? 0);
        $name    = trim((string) ($r->getPost('name') ?? $r->getJsonVar('name') ?? ''));
        $comment = trim((string) ($r->getPost('comment') ?? $r->getJsonVar('comment') ?? ''));
        $email   = trim((string) ($r->getPost('email') ?? $r->getJsonVar('email') ?? ''));
        if ($postId < 1 || $name === '' || $comment === '') {
            return $this->json(['success' => false, 'message' => 'name, comment and post_id are required']);
        }
        $approval = (int) ($this->generalSettings->comment_approval_system ?? 1) === 1;
        $db = \Config\Database::connect();
        $db->table('comments')->insert([
            'post_id' => $postId,
            'parent_id' => $parent,
            'user_id' => 0,
            'name' => mb_substr($name, 0, 255),
            'email' => mb_substr($email, 0, 255),
            'comment' => mb_substr($comment, 0, 5000),
            'ip_address' => $r->getIPAddress(),
            'like_count' => 0,
            'status' => $approval ? 0 : 1,
            'created_at' => date('Y-m-d H:i:s'),
        ]);
        return $this->json(['success' => true, 'pending' => $approval]);
    }
}
