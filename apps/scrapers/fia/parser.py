"""HTML parsers for FIA Careers (`fia.gov.pk/careers`), NPFTAS (`npftas.pk`), and NJP (`njp.gov.pk`)."""

from __future__ import annotations

import html as htmllib
import re
from datetime import date

from fia.client import FIA_CAREERS_URL, NPFTAS_BASE_URL, clean_official_url
from nts.normalizer import extract_bps, parse_date

_TAG_RE = re.compile(r"<[^>]+>")
_STRIP_STYLE_SCRIPT = re.compile(r"<(style|script)[^>]*>.*?</\1>", re.I | re.S)
_HREF_RE = re.compile(r'<a[^>]+href=["\']([^"\']+)["\'][^>]*>(.*?)</a>', re.I | re.S)
_NPF_POST_RE = re.compile(
    r"([A-Za-z][A-Za-z0-9 /&\-]{2,80}?)\s*\((BS-\d{1,2})\)\s*"
    r"(?:Age\s*:\s*(\d{2})\s*-?\s*Min\s*[–\-]\s*(\d{2})\s*-?\s*Max)?\s*"
    r"(?:Fee\s*:\s*(\d{2,6})/-)?",
    re.I,
)
_NJP_JOB_RE = re.compile(r'href=["\'](https?://njp\.gov\.pk/jobs/(\d+)|/jobs/(\d+))["\'][^>]*>(.*?)</a>', re.I | re.S)


def _clean(text: str) -> str:
    text = _STRIP_STYLE_SCRIPT.sub(" ", text)
    return " ".join(htmllib.unescape(_TAG_RE.sub(" ", text)).split())


def parse_fia_careers(html_text: str) -> list[dict]:
    """Parse `https://fia.gov.pk/careers` for open or upcoming vacancy cards/PDFs."""
    m = re.search(r"<main[^>]*>(.*?)</main>", html_text, re.I | re.S)
    body = m.group(1) if m else html_text
    plain = _clean(body)
    if "no vacancies at the moment" in plain.lower() and "nothing announced yet" in plain.lower():
        return []

    items: list[dict] = []
    seen: set[str] = set()
    for href, txt in _HREF_RE.findall(body):
        label = _clean(txt)
        low = (href + " " + label).lower()
        if not any(k in low for k in (".pdf", "job", "career", "vacanc", "advert", "npftas")):
            continue
        if "publications/" in low and "job" not in low and "advert" not in low:
            continue
        try:
            full_url = clean_official_url(htmllib.unescape(href), FIA_CAREERS_URL)
        except ValueError:
            continue
        if full_url in seen or full_url == FIA_CAREERS_URL:
            continue
        seen.add(full_url)
        items.append(
            {
                "channel": "fia_careers",
                "title": label or "FIA Recruitment Advertisement",
                "url": full_url,
                "pdf_url": full_url if full_url.lower().endswith(".pdf") else None,
                "last_date": None,
                "status": "open",
            }
        )
    return items


def parse_npftas_home(html_text: str) -> list[dict]:
    """Parse project cards and advertisement PDFs from `https://npftas.pk/`."""
    cleaned = _STRIP_STYLE_SCRIPT.sub(" ", html_text)
    projects: dict[str, dict] = {}
    pdfs: list[str] = []

    for href, _txt in _HREF_RE.findall(cleaned):
        raw_href = htmllib.unescape(href).strip()
        try:
            full_url = clean_official_url(raw_href, NPFTAS_BASE_URL)
        except ValueError:
            continue

        if "/project-details/" in full_url:
            proj_id = full_url.rstrip("/").split("/")[-1]
            if proj_id not in projects:
                projects[proj_id] = {
                    "channel": "npftas",
                    "project_id": proj_id,
                    "detail_url": full_url,
                    "pdf_url": None,
                    "title": "",
                }
        elif "/uploads/projects/" in full_url and full_url.lower().endswith(".pdf"):
            if full_url not in pdfs:
                pdfs.append(full_url)

    # Pair discovered project PDFs in order when project cards list PDFs alongside details
    proj_list = list(projects.values())
    for idx, proj in enumerate(proj_list):
        if idx < len(pdfs):
            proj["pdf_url"] = pdfs[idx]
    return proj_list


def parse_npftas_detail(html_text: str, project: dict) -> dict:
    """Parse one `https://npftas.pk/project-details/<id>` page for title, posts, age, fee, and dates."""
    plain = _clean(html_text)
    # Extract project title between "National Police Foundation Login Sign Up" and first post or "Subscribe"
    title = project.get("title") or ""
    if m := re.search(
        r"National Police Foundation\s+Login\s+Sign Up\s+(.*?)(?:\s+(?:Sub Inspector|Assistant|Constable|Stenotypist|LDC|UDC|Driver|Naib Qasid|Subscribe))",
        plain,
        re.I,
    ):
        title = m.group(1).strip(" -–")
    if not title and project.get("pdf_url"):
        title = project["pdf_url"].rsplit("/", 1)[-1].replace(".pdf", "").replace("_", " ")

    posts: list[dict] = []
    for m in _NPF_POST_RE.finditer(plain):
        post_name = m.group(1).strip()
        bps_list = extract_bps(m.group(2))
        posts.append(
            {
                "post_name": post_name,
                "post_name_raw": f"{post_name} ({m.group(2)})",
                "bps": bps_list,
                "age_min": int(m.group(3)) if m.group(3) else 18,
                "age_max": int(m.group(4)) if m.group(4) else None,
                "fee_pkr": int(m.group(5)) if m.group(5) else None,
            }
        )

    last_date = None
    if dm := re.search(
        r"(?:Last\s*Date|Closing\s*Date|Apply\s*Before)\s*[:\-]?\s*([0-9]{1,2}[-/ ][A-Za-z0-9]{2,9}[-/ ]20\d{2})", plain, re.I
    ):
        last_date = parse_date(dm.group(1))

    today_iso = date.today().isoformat()
    status = "closed" if (last_date and last_date < today_iso) else "open"

    return {
        "channel": "npftas",
        "project_id": project["project_id"],
        "title": title or f"NPFTAS Project {project['project_id']}",
        "detail_url": project["detail_url"],
        "pdf_url": project.get("pdf_url"),
        "last_date": last_date,
        "status": status,
        "posts": posts,
    }


def parse_njp_search(html_text: str) -> list[dict]:
    """Parse `/jobs/<id>` links from `https://njp.gov.pk/jobs/live?search=FIA`."""
    cleaned = _STRIP_STYLE_SCRIPT.sub(" ", html_text)
    jobs: dict[str, dict] = {}
    for href, id1, id2, txt in _NJP_JOB_RE.findall(cleaned):
        job_id = id1 or id2
        label = _clean(txt)
        if not job_id or label.lower() == "view details":
            continue
        try:
            full_url = clean_official_url(href, "https://njp.gov.pk/")
        except ValueError:
            continue
        if job_id not in jobs:
            jobs[job_id] = {"channel": "njp_fia", "job_id": job_id, "title": label, "detail_url": full_url}
    return list(jobs.values())


def parse_njp_detail(html_text: str, stub: dict) -> dict | None:
    """Parse `https://njp.gov.pk/jobs/<id>` and return None if it is NOT an FIA listing."""
    plain = _clean(html_text)
    employer = ""
    if em := re.search(r"About Employer\s+(.*?)\s+National Jobs Portal", plain, re.I):
        employer = em.group(1).strip()

    is_fia = bool(re.search(r"\bfederal\s+investigation\s+agency\b|\bfia\b", f"{stub.get('title', '')} {employer}", re.I))
    if not is_fia:
        return None

    bps_list = extract_bps(plain[:2000])
    last_date = None
    if dm := re.search(r"(?:Application\s*Deadline|Deadline)\s*[:\-]?\s*(\d{1,2}\s+[A-Za-z]{3,9}\s+20\d{2})", plain, re.I):
        last_date = parse_date(dm.group(1))

    posted_date = None
    if pm := re.search(r"Posted\s*[:\-]?\s*(\d{1,2}\s+[A-Za-z]{3,9}\s+20\d{2})", plain, re.I):
        posted_date = parse_date(pm.group(1))

    vac_count = None
    if vm := re.search(r"Vacancies\s*[:\-]?\s*(\d{1,5})\b", plain, re.I):
        vac_count = int(vm.group(1))

    age_min = 18
    age_max = None
    if am := re.search(r"Minimum\s*Age\s*Limit\s*Min\s*[:\-]?\s*(\d{2})", plain, re.I):
        age_min = int(am.group(1))
    if ax := re.search(r"Age\s*Limit\s*Max\s*[:\-]?\s*(\d{2})", plain, re.I):
        age_max = int(ax.group(1))

    exp_years = None
    if ex := re.search(r"Experience\s*[:\-]?\s*(\d{1,2})\+?\s*years?", plain, re.I):
        exp_years = int(ex.group(1))

    place = "Islamabad"
    if pl := re.search(r"Place\s*of\s*Posting\s*[:\-]?\s*([A-Za-z ,/]{2,60}?)(?:\s+Read More|\s+Eligibility)", plain, re.I):
        place = pl.group(1).strip()

    qual = None
    if qm := re.search(r"Qualification\s*[:\-]?\s*(.{10,220}?)(?:\s+Skill|\s+Place|\s+Read More)", plain, re.I):
        qual = qm.group(1).strip()

    today_iso = date.today().isoformat()
    status = "closed" if (last_date and last_date < today_iso) else "open"

    return {
        "channel": "njp_fia",
        "job_id": stub["job_id"],
        "title": stub["title"],
        "detail_url": stub["detail_url"],
        "employer": employer or "Federal Investigation Agency",
        "bps": bps_list,
        "last_date": last_date,
        "announce_date": posted_date,
        "total_posts": vac_count,
        "age_min": age_min,
        "age_max": age_max,
        "experience_years_min": exp_years,
        "place": place,
        "qualification": qual,
        "status": status,
    }
