# NADRA Desktop Sync Runbook (Phase 1)

`careers.nadra.gov.pk` blocks server-side HTTP/Playwright via Akamai Edge (`403`), while a normal desktop Chrome browser loads it cleanly.

## Operator Steps (~3 minutes)
1. Open desktop Chrome and navigate to `https://careers.nadra.gov.pk/JobListing`.
2. Open DevTools Console (or click the saved bookmarklet from `scripts/nadra_bookmarklet.js`).
   - It fetches each rendered `JobDetail?VacancyId=...` in your browser session, hashes any `/Lookup/DownloadPdf` attachment with SHA-256, and downloads `nadra-sync-YYYY-MM-DD.json`.
3. Upload the JSON to LastBell:
   ```powershell
   python scripts/nadra_upload.py nadra-sync-2026-12-06.json
   ```
4. Review the JSON report (`accepted`, `created`, `updated`, `needs_recheck_flagged`, `rejected`).
5. `/org/nadra` and `/idare` update via the `listing_events` outbox (`notify` + `/api/revalidate`).
