# Mourasel News — backend (server-side API for the app)

These are the files **we added** to the existing CodeIgniter 4 news CMS on
`mouraselnews.com` to power the mobile app. They are NOT the whole CMS (that's a
commercial vendor codebase); just our additions + the changes to make.

## Files here
| File | Goes on server at |
|---|---|
| `ApiController.php` | `app/Controllers/ApiController.php` |
| `PushController.php` | `app/Controllers/PushController.php` |
| `app-privacy.html` | doc root: `public_html/app-privacy.html` (served at `/app-privacy.html`) |

## JSON API endpoints (all under `https://mouraselnews.com/api`)
- `GET /api/ping`
- `GET /api/categories` — menu categories (`show_on_menu=1`)
- `GET /api/latest?page=N` — latest posts (15/page)
- `GET /api/breaking` — breaking news
- `GET /api/category/{name_slug}?page=N`
- `GET /api/post/{id}` — full article + `related[]`
- `GET /api/search?q=...&page=N`
- `POST /api/register-token` — `{token, platform}` device push token
- `GET /api/comments/{postId}` — approved comments
- `POST /api/comment` — `{post_id,name,comment[,email,parent_id]}` (moderated)
- `GET /cron/send-breaking-push` — cron: pushes new breaking posts via FCM

## Changes to the CMS's own files (apply by hand; backups were made on server)
1. **`app/Config/Routes.php`** — after the `gnews/feed` route, add the `api` group
   (routes for the endpoints above) + `$routes->get('cron/send-breaking-push', 'PushController::sendBreaking');`
2. **`app/Config/Filters.php`** — exclude API/cron from CSRF:
   `'csrf' => ['except' => ['api/*', 'cron/*']]` (rest of site stays protected).
3. **`app/Common.php`** — `convertToXMLCharacter()` made null-safe (`(string)$str` + `str_replace`)
   to fix the `gnews/feed` 500.

## Database
Tables (utf8mb4):
```sql
CREATE TABLE app_device_tokens (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  token VARCHAR(255) NOT NULL, platform VARCHAR(16), lang_id INT,
  enabled TINYINT(1) NOT NULL DEFAULT 1, created_at DATETIME, updated_at DATETIME,
  UNIQUE KEY uniq_token (token)) ENGINE=InnoDB;
CREATE TABLE app_pushed_posts (
  post_id BIGINT UNSIGNED PRIMARY KEY, pushed_at DATETIME) ENGINE=InnoDB;
```
Settings (general_settings): `cache_system=1`, `refresh_cache_database_changes=1`.

## Firebase / push
- `PushController` sends via **FCM HTTP v1** using a service-account JSON at
  `/home/mouraselnews/fcm-service-account.json` (NOT in this repo — it's a secret).
- Cron (every 3 min): `*/3 * * * * curl -s https://mouraselnews.com/cron/send-breaking-push`

## Performance fixes applied to the site (ops, not code here)
- Enabled CMS page cache (`cache_system=1`).
- Sessions moved from DB (`DatabaseHandler`) to file (`FileHandler`) in `app/Config/Session.php`.
- Raised php82 FPM `pm.max_children` 5→30 for the mouraselnews pool.
