"""Upload a desktop-exported NADRA sync JSON file to `POST /v1/internal/nadra/sync`.

Usage:
  python scripts/nadra_upload.py nadra-sync-2026-12-06.json
"""

from __future__ import annotations

import json
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path


def _load_dotenv(root: Path) -> None:
    env_file = root / ".env"
    if not env_file.exists():
        return
    for line in env_file.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        os.environ.setdefault(k.strip(), v.strip())


def main() -> None:
    if len(sys.argv) < 2:
        sys.exit("Usage: python scripts/nadra_upload.py <nadra-sync.json>")

    root = Path(__file__).resolve().parents[1]
    _load_dotenv(root)

    api_base = (os.getenv("API_PUBLIC_URL") or "http://127.0.0.1:8000").rstrip("/")
    api_key = os.getenv("INTERNAL_API_KEY") or ""
    if not api_key:
        sys.exit("INTERNAL_API_KEY is not set in .env")

    payload = Path(sys.argv[1]).read_bytes()
    req = urllib.request.Request(
        f"{api_base}/v1/internal/nadra/sync",
        data=payload,
        method="POST",
        headers={
            "Content-Type": "application/json",
            "X-API-Key": api_key,
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            print(json.dumps(json.loads(resp.read().decode("utf-8")), indent=2))
    except urllib.error.HTTPError as exc:
        sys.exit(f"Upload failed: HTTP {exc.code} {exc.read().decode('utf-8', errors='replace')}")


if __name__ == "__main__":
    main()
