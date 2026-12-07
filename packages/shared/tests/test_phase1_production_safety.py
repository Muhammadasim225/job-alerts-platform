"""Validation tests for Phase 1 production safety configs and backup/restore scripts."""

from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]


def test_prod_compose_override_has_restart_and_healthchecks():
    text = (ROOT / "docker-compose.prod.yml").read_text(encoding="utf-8")
    for svc in ("api:", "postgres:", "redis:", "scraper-worker:", "scraper-beat:", "notifier:", "web:", "nginx:"):
        assert svc in text
    assert text.count("restart: unless-stopped") >= 8
    assert "healthcheck:" in text
    assert "nginx:1.27-alpine" in text
    assert "./deploy/nginx/lastbell.conf:/etc/nginx/conf.d/default.conf:ro" in text


def test_nginx_conf_has_cloudflare_real_ip_ratelimit_and_security():
    conf = (ROOT / "deploy" / "nginx" / "lastbell.conf").read_text(encoding="utf-8")
    assert "real_ip_header CF-Connecting-IP;" in conf
    assert "limit_req_zone $binary_remote_addr zone=api_auth:" in conf
    assert "limit_req_zone $binary_remote_addr zone=api_general:" in conf
    assert "location = /nginx-health" in conf
    assert "access_log off;" in conf
    assert "location = /api/revalidate" in conf
    assert "deny all;" in conf
    assert 'add_header Cache-Control "no-store" always;' in conf


def test_backup_and_restore_scripts_have_safety_guards():
    backup = (ROOT / "scripts" / "backup_postgres.sh").read_text(encoding="utf-8")
    restore = (ROOT / "scripts" / "test_restore.sh").read_text(encoding="utf-8")
    assert "set -euo pipefail" in backup
    assert "pg_dump" in backup
    assert "sha256sum" in backup
    assert "RCLONE_REMOTE" in backup
    assert "BACKUP_SCP_DEST" in backup
    assert "trap cleanup EXIT" in backup

    assert "set -euo pipefail" in restore
    assert "sha256sum -c" in restore
    assert "pg_restore" in restore
    assert "--exit-on-error" in restore
    assert "DROP DATABASE IF EXISTS" in restore
    assert "trap cleanup EXIT" in restore
