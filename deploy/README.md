# LastBell Pakistan — Contabo VPS Production Deployment & Safety Runbook

## 1. Start Production Stack
```bash
docker compose -f docker-compose.yaml -f docker-compose.prod.yml --profile workers --profile web up -d
```
- Local `docker-compose.yaml` stays unchanged (`restart: "no"`).
- `docker-compose.prod.yml` enables `restart: unless-stopped`, `web` & `scraper-beat` healthchecks, disables `mailpit`, and starts `nginx` on ports `80`/`443`.

## 2. Configure Off-VPS Backups (Free / Open-Source)
Install `rclone` on the VPS and configure a remote (e.g. Cloudflare R2 10 GB free, Backblaze B2 10 GB free, or SFTP/Google Drive):
```bash
rclone config
```
Add to `.env`:
```env
RCLONE_REMOTE=rclone_remote:lastbell-backups
HEALTHCHECK_URL_BACKUP=https://hc-ping.com/<your-uuid>
```
*(Alternatively set `BACKUP_SCP_DEST=user@backup-host:/backups/lastbell`.)*

## 3. Enable Daily Backups & Weekly Restore Tests (systemd)
```bash
sudo cp deploy/systemd/lastbell-*.service deploy/systemd/lastbell-*.timer /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now lastbell-backup.timer lastbell-restore-test.timer
systemctl list-timers 'lastbell-*'
```

## 4. Manual Backup & Restore Drill
```bash
chmod +x scripts/backup_postgres.sh scripts/test_restore.sh
./scripts/backup_postgres.sh
./scripts/test_restore.sh
```

## 5. Cloudflare & Firewall
See `deploy/cloudflare/README.md` for SSL Full (strict), Cache Rules (bypass `/v1/auth/*`, `/v1/account/*`, `/v1/internal/*`, `/api/*`), and UFW firewall rules allowing only Cloudflare IPs to reach ports 80/443.
