"""Extract structured FPSC GR cases from Consolidated Advertisement PDFs."""

from __future__ import annotations

import re
from pathlib import Path

import pdfplumber

from nts.normalizer import parse_date

_CASE_RE = re.compile(r"Case\s*No\.?\s*(F\.\s*\d+-[A-Za-z0-9]+/\d{4}-[A-Za-z0-9]+)", re.I)
_CLOSING_HEADER_RE = re.compile(r"apply\s+on-?line\s+upto\s+([0-9]{1,2}(?:st|nd|rd|th)?\s+[A-Za-z]+,?\s+20\d{2})", re.I)
_TEST_HEADER_RE = re.compile(r"tentatively\s+w\.e\.f\.?\s+([0-9]{1,2}(?:st|nd|rd|th)?\s+[A-Za-z]+,?\s+20\d{2})", re.I)
_ANNOUNCE_HEADER_RE = re.compile(r"Islamabad,\s+the\s+([0-9]{1,2}(?:st|nd|rd|th)?\s+[A-Za-z]+,?\s+20\d{2})", re.I)
_VACANCY_INT_RE = re.compile(r"\((\d+)\)")
_WORD_NUMS = {
    "one": 1,
    "two": 2,
    "three": 3,
    "four": 4,
    "five": 5,
    "six": 6,
    "seven": 7,
    "eight": 8,
    "nine": 9,
    "ten": 10,
}


def _clean_page(page):
    """Strip FPSC's gray diagonal/large watermark characters."""
    return page.filter(
        lambda obj: obj.get("object_type") != "char"
        or (obj.get("size", 0) < 17 and obj.get("non_stroking_color") != (0.501961, 0.501961, 0.501961))
    )


def _clean_text(value: str | None) -> str:
    return " ".join((value or "").split())


def _parse_vacancy_count(text: str | None) -> int | None:
    if not text:
        return None
    m = _VACANCY_INT_RE.search(text)
    if m:
        return int(m.group(1))
    m2 = re.search(r"\b(\d+)\b", text)
    if m2:
        return int(m2.group(1))
    for word, val in _WORD_NUMS.items():
        if re.search(rf"\b{word}\b", text, re.I):
            return val
    return None


def extract_fpsc_advert_cases(pdf_path: Path) -> dict:
    """Parse an FPSC Consolidated Advertisement PDF into header dates + per-case dicts."""
    cases: dict[str, dict] = {}
    ordered_case_keys: list[str] = []
    announce_date: str | None = None
    default_closing_date: str | None = None
    tentative_test_date: str | None = None
    last_case_no: str | None = None

    with pdfplumber.open(str(pdf_path)) as pdf:
        for p_idx, raw_page in enumerate(pdf.pages):
            page = _clean_page(raw_page)
            page_text = page.extract_text() or ""

            if p_idx == 0:
                if m := _ANNOUNCE_HEADER_RE.search(page_text):
                    announce_date = parse_date(m.group(1))
                if m := _CLOSING_HEADER_RE.search(page_text):
                    default_closing_date = parse_date(m.group(1))
                if m := _TEST_HEADER_RE.search(page_text):
                    tentative_test_date = parse_date(m.group(1))

            # Locate Case No anchors by y-coordinate on this page
            lines = page_text.splitlines()
            # Also use extract_words to get exact y-positions of Case No headers
            words = page.extract_words()
            case_anchors: list[tuple[float, str]] = []
            # Reconstruct lines by top coordinate (~3pt tolerance)
            line_buckets: list[tuple[float, str]] = []
            for w in sorted(words, key=lambda x: (round(x["top"], 1), x["x0"])):
                if line_buckets and abs(line_buckets[-1][0] - w["top"]) <= 4.0:
                    line_buckets[-1] = (line_buckets[-1][0], f"{line_buckets[-1][1]} {w['text']}")
                else:
                    line_buckets.append((w["top"], w["text"]))

            for top_y, line_txt in line_buckets:
                if cm := _CASE_RE.search(line_txt):
                    cno = re.sub(r"\s+", "", cm.group(1)).upper()
                    case_anchors.append((top_y, cno))

            tables = page.find_tables()
            for tbl_obj in tables:
                tbl_top = tbl_obj.bbox[1]
                # Find the nearest case anchor above this table; if none above, continue previous page's case
                above = [cno for (cy, cno) in case_anchors if cy <= tbl_top + 6]
                case_no = above[-1] if above else last_case_no
                if not case_no:
                    continue
                last_case_no = case_no

                if case_no not in cases:
                    cases[case_no] = {"case_no": case_no}
                    ordered_case_keys.append(case_no)

                entry = cases[case_no]
                for row in tbl_obj.extract() or []:
                    if not row or len(row) < 2:
                        continue
                    label = _clean_text(row[0]).lower()
                    val = _clean_text(row[1])
                    if not val:
                        continue
                    if "post with pay scale" in label:
                        entry["post_with_scale"] = val
                    elif "ministry" in label or "department" in label:
                        entry["department"] = val
                    elif "qualification" in label:
                        entry["qualification"] = val
                    elif "age limit" in label:
                        entry["age_limit"] = val
                    elif "vacanc" in label:
                        entry["vacancies_raw"] = val
                        entry["total_posts"] = _parse_vacancy_count(val)
                    elif "domicile" in label or "quota" in label:
                        entry["domicile_quota"] = val
                    elif "place of posting" in label:
                        entry["place_of_posting"] = val
                    elif "closing date" in label:
                        entry["closing_date"] = parse_date(val) or val

            # If a case anchor appeared after the last table on this page, remember it for next page
            if case_anchors:
                last_case_no = case_anchors[-1][1]

    return {
        "announce_date": announce_date,
        "closing_date": default_closing_date,
        "test_date": tentative_test_date,
        "cases": [cases[k] for k in ordered_case_keys if cases[k].get("post_with_scale")],
    }
