# Cloudflare Free Plan Configuration for DeadlineBell Pakistan

Use Cloudflare in front of the Contabo VPS Nginx reverse proxy:

## 1. DNS & Origin Protection
- Proxy (orange cloud) enabled on `@` (`lastbell.pk`) and `www` (`www.lastbell.pk`) pointing to the Contabo VPS IPv4.
- On the VPS firewall (`ufw`), allow ports `80` and `443` **only from Cloudflare IP ranges** (and SSH `22` only from your admin IP). Never expose `5432`, `6379`, `8000`, `3100`, or `5555` publicly.

## 2. SSL/TLS
- Mode: **Full (strict)** once Cloudflare Origin Certificate is placed in `deploy/nginx/certs/` (or **Full** during initial bring-up).
- Enable **Always Use HTTPS** and **Automatic HTTPS Rewrites**.

## 3. Cache Rules (Do Not Blindly Cache API/User Data)
1. **Bypass Cache** (Priority 1):
   - URI Path starts with `/v1/auth/`
   - OR URI Path starts with `/v1/account/`
   - OR URI Path starts with `/v1/alerts/`
   - OR URI Path starts with `/v1/internal/`
   - OR URI Path starts with `/api/`
   - OR URI Path equals `/signin`, `/settings`, `/alerts`
   - Action: **Bypass cache**
2. **Static Assets** (Priority 2):
   - URI Path starts with `/_next/static/`
   - Action: **Eligible for cache**, Edge TTL `1 month`, Browser TTL `1 month`.

## 4. Rate Limiting (Free Plan: 1 rule)
- Path starts with `/v1/auth/` -> max `5` requests per `1 minute` per IP -> Action: `Block` for `1 minute`.
