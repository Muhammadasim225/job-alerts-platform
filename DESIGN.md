# LastBell Pakistan — Design System (`DESIGN.md`)

**Status:** Locked · **Stack:** Next.js 16 (App Router) + Tailwind CSS v4 + TypeScript
**References consulted:** `aljazeera` (flat paper density, Roboto/system stack, hairline rules), `nerdwallet` (comparison tables, near-square corners, minimal shadows, trust washes), `mydealz` (high-density white-card feed, compact status vocabulary). No external brand palette, font, or identity is copied.

---

## 1. Visual Theme & Product Promise

LastBell is a Pakistan govt-jobs, admissions, and testing-agency alerts platform built for job seekers (18–30, Matric to Masters) on mid-range Android phones and slow prepaid data.
- **Core promise:** Find the deadline in 5 seconds, verify the official source link, set a free alert.
- **Anti-slop rule:** No gradients, no glassmorphism, no purple-tinted surfaces, no stock photos, no AI illustrations, no cards-in-cards, no invented numbers.

---

## 2. Locked Color Tokens

| Role | Token | Hex | Usage |
|---|---|---|---|
| Brand Blue | `--color-primary` | `#0F5C85` | Primary CTA buttons, brand mark, active nav, links |
| Ink | `--color-ink` | `#0B3F5C` | Dark headings, hover states, footer background |
| Amber | `--color-amber` | `#F59E0B` | Bell logo, reminder icon, small highlights ONLY (never text on white) |
| Background | `--color-background` | `#F8FAFC` | Page canvas (clean cool slate — never `#FAF8FF`) |
| Surface | `--color-surface` | `#FFFFFF` | Cards, header, bottom nav, tables |
| Surface Subtle | `--color-surface-subtle` | `#F1F5F9` | Table headers, hover rows, input fills |
| Text | `--color-text` | `#0F172A` | Primary body and titles |
| Muted | `--color-muted` | `#475569` | Metadata, secondary labels (WCAG AA on `#FFFFFF` and `#F8FAFC`) |
| Border | `--color-border` | `#E2E8F0` | 1px hairline borders on cards, dividers, tables |

### Status Chips (always carry words + icon, never colour alone)
- **Urgent (≤ 3 days):** `bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]` — *"Aaj aakhri din"* / *"2 din baqi"*
- **Closing Soon (4–7 days):** `bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]` — *"5 din baqi"*
- **Fresh / Today:** `bg-[#EFF6FF] text-[#0F5C85] border-[#BFDBFE]` — *"Aaj aayi"*
- **Open:** `bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]` — *"Open"*
- **Extended:** `bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]` — *"Last date barha di gayi: {old} → {new}"*
- **Closed:** `bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]` — *"Closed"*

---

## 3. Typography & Scale

- **Font stack:** `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif` (Roboto on Android). Never swap in Inter or Poppins.
- **Locked Type Scale (no 11/12/13/15/17px drift on one screen):**
  - **H1:** `24px` mobile / `30px` desktop (`font-bold leading-tight tracking-tight text-[#0B3F5C]`) — always the largest element on the page
  - **H2:** `20px` (`font-bold leading-snug text-[#0F172A]`)
  - **H3:** `18px` (`font-semibold leading-snug text-[#0F172A]`)
  - **Body:** `16px` (`leading-relaxed text-[#0F172A]`)
  - **Meta / Table / Nav / Chip:** `14px` (`leading-normal text-[#475569]`)
- **Numbers & Dates:** always `tabular-nums` (`font-variant-numeric: tabular-nums`) so dates, BPS grades, and seat counts align cleanly.
- **Language:** English for titles, headings, and job data; simple Roman Urdu for value lines, buttons, and empty states. Never mix both in one sentence; never use the phrase `"sarkari naukri"`.

---

## 4. Spacing, Radius, Elevation & Touch Targets

- **Spacing scale (8px grid):** `4px`, `8px`, `12px`, `16px`, `24px`, `32px`, `48px`.
- **Mobile side padding:** `16px` (`px-4`).
- **Touch targets:** minimum `44px` height/width for all interactive buttons, tabs, and chips.
- **Radius:** `8px` (`rounded-lg`) for cards, buttons, inputs, and banners; `9999px` (`rounded-full`) for status chips and filter pills only.
- **Shadows:** NONE on cards, header, or bottom nav (use `1px solid #E2E8F0` hairlines instead). Shadows are reserved strictly for modals/sheets/dialogs.

---

## 5. Core Components

### `ListingCard` (5 states: urgent ≤3d, closing ≤7d, fresh/today, open, closed)
- Flat `#FFFFFF` card, `rounded-lg`, `1px solid #E2E8F0`, `p-4` (`16px`).
- **No cards-in-cards:** footer row uses a `1px` top hairline (`border-t border-[#E2E8F0] pt-3`), NEVER a nested shaded `rounded-lg` box.
- **Urgent hierarchy:** `variant="urgent"` adds a full urgent border (`border-[#FECACA]`) with a subtle wash (`bg-[#FEF2F2]/30`) and urgent status chip so urgent deadlines stand out immediately without side-tab bars or shouting.
- Single-line meta with `tabular-nums`: `Last date · BPS · Source · City`.

---

## 6. SEO, Performance & Trust Guardrails

- **LCP target:** ~1s on 3G/4G mid-range Android. Zero WebGL, zero scroll-scrubbed video, zero JS animation libraries on the feed.
- **Crawlability:** Semantic HTML (`<header>`, `<main>`, `<article>`, `<aside>`, `<footer>`), one `<h1>` per page, server-rendered App Router + ISR (`revalidate = 60`), JSON-LD (`Organization`, `WebSite`, `FAQPage`, `JobPosting` / `BreadcrumbList`), canonical URLs, `robots.ts`, `sitemap.ts`.
- **Trust:** Every listing shows official source link + "Last checked" timestamp + PID number where known. Footer disclaimer on every page: *"LastBell ek independent website hai, kisi sarkari idare se taaluq nahi. Hamesha official advert se confirm karein."*
