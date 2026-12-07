/* LastBell NADRA Desktop Sync Bookmarklet (runs in Chrome on https://careers.nadra.gov.pk/JobListing)
 * Paste into Chrome DevTools Console (Ctrl+Shift+J) and press Enter.
 * Downloads `nadra-sync-YYYY-MM-DD.json` for upload via `python scripts/nadra_upload.py <file>`.
 */
(async () => {
  if (!location.hostname.endsWith("careers.nadra.gov.pk")) {
    alert("Open https://careers.nadra.gov.pk/JobListing first.");
    return;
  }
  const startedAt = new Date().toISOString();
  const sha256Hex = async (buf) => {
    const hash = await crypto.subtle.digest("SHA-256", buf);
    return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, "0")).join("");
  };
  const MONTHS = { jan:1, feb:2, mar:3, apr:4, may:5, jun:6, jul:7, aug:8, sep:9, oct:10, nov:11, dec:12 };
  const parseIsoDate = (raw) => {
    if (!raw) return null;
    const m = raw.trim().match(/^(\d{1,2})[-\s/]([A-Za-z]{3,9})[-\s/](20\d{2})$/);
    if (m) {
      const mo = MONTHS[m[2].slice(0, 3).toLowerCase()];
      if (mo) return `${m[3]}-${String(mo).padStart(2, "0")}-${String(Number(m[1])).padStart(2, "0")}`;
    }
    const d = new Date(raw.replace(/-/g, " "));
    return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
  };
  const BAD_TITLES = /^(job details?|view details?|click here.*|apply now|nadra|current openings|details|more)$/i;

  const linkMap = new Map();
  const collectLinks = (root) => {
    for (const a of root.querySelectorAll('a[href*="VacancyId"], a[href*="JobDetail"]')) {
      const detailUrl = new URL(a.getAttribute("href"), location.origin).href;
      const vid = new URL(detailUrl).searchParams.get("VacancyId");
      if (!vid || linkMap.has(vid)) continue;
      const aText = (a.textContent || "").replace(/\s+/g, " ").trim();
      const card = a.closest(".cards, .card, .job-card, tr, li");
      let cardHeading = "";
      if (card) {
        const candidates = Array.from(card.querySelectorAll("h1,h2,h3,h4,h5,.card-title,.job-title,.title,strong,b,span"))
          .map((el) => (el.textContent || "").replace(/\s+/g, " ").trim())
          .filter((t) => t.length > 4 && !BAD_TITLES.test(t) && !/^(location|age limit|qualification|open date|last date)/i.test(t));
        cardHeading = candidates[0] || "";
      }
      const fallbackTitle = (!BAD_TITLES.test(aText) && aText.length > 4) ? aText : cardHeading;
      linkMap.set(vid, { detailUrl, fallbackTitle });
    }
  };
  collectLinks(document);

  if (linkMap.size === 0) {
    const tok = document.querySelector('input[name="__RequestVerificationToken"]')?.value || "";
    const body = new URLSearchParams({ page_no: "0", count: "25", searchText: "", status: "" });
    if (tok) body.set("__RequestVerificationToken", tok);
    try {
      const r = await fetch("/JobListing/GetJobsList", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8", "X-Requested-With": "XMLHttpRequest" },
        body: body.toString(),
        credentials: "include",
      });
      const json = await r.json();
      if (json?.result) {
        const tmp = new DOMParser().parseFromString(json.result, "text/html");
        collectLinks(tmp);
      }
    } catch (e) {
      console.warn("GetJobsList fallback failed:", e);
    }
  }

  console.log(`Found ${linkMap.size} NADRA VacancyId links.`);
  const listings = [];
  for (const [vid, { detailUrl, fallbackTitle }] of linkMap.entries()) {
    const resp = await fetch(detailUrl, { credentials: "include" });
    const html = await resp.text();
    const doc = new DOMParser().parseFromString(html, "text/html");
    const text = (doc.body.innerText || "").replace(/\s+/g, " ");

    const headings = Array.from(doc.querySelectorAll("h1,h2,h3,h4,h5,.job-title,.card-title,.profile-user-info,strong"))
      .map((e) => e.textContent.replace(/\s+/g, " ").trim())
      .filter((t) => t.length > 4 && t.length < 180 && !BAD_TITLES.test(t) && !/^(job description|terms|important|apply|home)/i.test(t));
    const title = (fallbackTitle || headings[0] || "NADRA Position").trim();

    const loc = (text.match(/(?:Job\s*Location|Location)\s*:\s*([^|]+?)(?:Age\s*Limit|Apply\s*Before|Qualification|$)/i) || [])[1]?.trim() || null;
    const age = (text.match(/Age\s*Limit\s*:\s*([0-9]+\s*Years?)/i) || [])[1] || null;

    let qual = null;
    let exp = null;
    let postsText = title;
    const tbl = Array.from(doc.querySelectorAll("table")).find((t) => /post/i.test(t.rows[0]?.innerText || ""));
    if (tbl && tbl.rows.length >= 2) {
      const rowPosts = [];
      const rowQuals = [];
      for (let i = 1; i < tbl.rows.length; i++) {
        const c0 = (tbl.rows[i].cells[0]?.innerText || "").replace(/\s+/g, " ").trim();
        const c1 = (tbl.rows[i].cells[1]?.innerText || "").replace(/\s+/g, " ").trim();
        if (c0) rowPosts.push(c0);
        if (c1) rowQuals.push(c1);
      }
      if (rowPosts.length) postsText = rowPosts.join("; ").slice(0, 300);
      if (rowQuals.length) qual = rowQuals[0].slice(0, 300);
    }
    if (!qual) {
      const qm = text.match(/(?:Educational\s*Background|Qualification)\s*:\s*(.{8,220}?)(?:Salary|Professional\s*Experience|Job\s*Location|Terms|$)/i);
      if (qm && !/^&?\s*Experience/i.test(qm[1].trim())) qual = qm[1].trim();
    }
    const em = text.match(/(?:Professional\s*Experience|Minimum\s+Experience|Experience)\s*:\s*(.{6,220}?)(?:Responsibilities|Competencies|Job\s*Location|Terms|$)/i);
    if (em && !/^(?:District|Job\s*Location)/i.test(em[1].trim())) exp = em[1].trim();

    const dlRaw = (text.match(/(?:Apply\s*Before|Last\s*Date|Closing\s*Date)\s*[:\-]?\s*([0-9]{1,2}[-\s/][A-Za-z]{3,9}[-\s/]20\d{2})/i) || [])[1] || null;
    const deadline = parseIsoDate(dlRaw);
    if (!deadline) {
      console.warn("Skipped (no deadline parsed):", title, dlRaw);
      continue;
    }
    const pdfA = doc.querySelector('a[href*="DownloadPdf"]');
    let adPdfUrl = null;
    let adPdfSha = null;
    if (pdfA) {
      adPdfUrl = new URL(pdfA.getAttribute("href"), location.origin).href;
      try {
        const pdfResp = await fetch(adPdfUrl, { credentials: "include" });
        if (pdfResp.ok) adPdfSha = await sha256Hex(await pdfResp.arrayBuffer());
      } catch {}
    }
    listings.push({
      vacancy_id: vid,
      title,
      department_or_region: loc,
      location: loc,
      job_type: "Contractual",
      posts_text: postsText,
      qualification: qual,
      age_limit: age,
      experience: exp,
      deadline,
      detail_url: detailUrl,
      apply_url: detailUrl,
      ad_pdf_url: adPdfSha ? adPdfUrl : null,
      ad_pdf_sha256: adPdfSha,
      scraped_at: new Date().toISOString(),
    });
  }
  console.log("Sample exported listings:", listings.slice(0, 2));
  const envelope = {
    schema_version: 1,
    run_id: `${startedAt}-desktop`,
    operator_id: "operator",
    source_portal: "https://careers.nadra.gov.pk/JobListing",
    started_at: startedAt,
    finished_at: new Date().toISOString(),
    listings,
    listings_closed: [],
  };
  const blob = new Blob([JSON.stringify(envelope, null, 2)], { type: "application/json" });
  const dl = document.createElement("a");
  dl.href = URL.createObjectURL(blob);
  dl.download = `nadra-sync-${new Date().toISOString().slice(0, 10)}.json`;
  dl.click();
  alert(`Exported ${listings.length} NADRA listings.`);
})();
