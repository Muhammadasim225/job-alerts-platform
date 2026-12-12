# DeadlineBell Pakistan — Design System (`DESIGN.md`)

**Status:** Locked · **Stack:** Next.js 16 (App Router) + Tailwind CSS v4 + TypeScript
**References consulted:** `aljazeera` (flat paper density, Roboto/system stack, hairline rules), `nerdwallet` (comparison tables, near-square corners, minimal shadows, trust washes), `mydealz` (high-density white-card feed, compact status vocabulary). No external brand palette, font, or identity is copied.

**Palette decision (7 Dec 2026, market research — not an arbitrary lock).** Before
choosing, the category was studied: Rozee.pk / JobsAlert.pk / PaperPK / GMC
(Pakistan), Indeed / LinkedIn / USAJobs (global), plus SEO-design and PWA
principles. Every serious job platform uses ONE deep blue as its trust colour;
blue = trust/professionalism in directory colour psychology; Rozee's mobile
PageSpeed is 35/100 (4.75s load) so speed is the gap to win. Considered and
rejected: dark blue + green (reads "official government", forbidden; green is
also the fake-"synced" telemetry colour in this codebase), black + yellow
(GOV.UK-style — too stark on low-end Android, yellow fails text contrast,
mimics a government system), teal/cyan SaaS palette (generic AI-SaaS slop).
**Chosen: deep blue #0F5C85 + ink #0B3F5C + amber #F59E0B** — the amber is the
single warm accent (the bell = brand recall), never text, never a large fill.
The palette is a deliberate research-backed choice; what is locked is that it
is applied CONSISTENTLY through one token system (see the mapping table below).

---

## 1. Visual Theme & Product Promise

DeadlineBell is a Pakistan govt-jobs, admissions, and testing-agency alerts platform built for job seekers (18–30, Matric to Masters) on mid-range Android phones and slow prepaid data.
- **Core promise:** Find the deadline in 5 seconds, verify the official source link, set a free alert.
- **Anti-slop rule:** No gradients, no glassmorphism, no purple-tinted surfaces, no stock photos, no AI illustrations, no cards-in-cards, no invented numbers.
- **Photos:** real, credited, compressed, lazy-loaded ONLY, where they earn their place. No stock filler, no AI imagery. (0 photos ship in the 7 Dec 2026 pass — no real asset exists in the repo; a real photo earns its place only when Muhammad supplies one.)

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

### Token mapping — what the code actually uses (read before editing)
The codebase uses Material-3 token NAMES (a Stitch-ism). Their VALUES in
`apps/web/src/app/globals.css` mostly resolve to the locked hexes above — there
is no purple anywhere. Do NOT rename the tokens in a de-slop pass; fix values
and usages. Known traps:
- `--color-primary-container` is **aliased to `#0F5C85`** (identical to primary). It is NOT a light container. Do not use it for light tints — use `--color-primary-fixed` (`#E0F2FE`). Buttons that mean "solid primary" must use `bg-primary` (with `hover:bg-ink`), never `bg-primary-container` + a dead `hover:bg-primary`.
- `--color-surface` is `#FFFFFF` (fixed 7 Dec 2026; it was `#F8FAFC`). Page canvas uses `--color-background` (`#F8FAFC`). Never use `bg-surface` for a page background.
- `--color-surface-container-high` / `-highest` resolve to `#E2E8F0` — the BORDER hex. Never use them as fills; use `--color-surface-container-low` (`#F1F5F9`).
- `--color-tertiary` is `#92400E` (brown) and `--color-tertiary-container` is `#78350F` (dark brown). They are NOT amber. Amber exists only as `--color-tertiary-fixed-dim` (`#F59E0B`) and must never be body/heading text or a large fill.
- `--color-error` is `#DC2626` (bright red). Urgent TEXT is `#991B1B`, not `#DC2626`. Emerald/green (`#10B981`, `#059669`, `#25D366`, `bg-emerald-*`) is banned as a UI colour except the Open chip above; WhatsApp actions are white + 1px border + brand text.
- `font-mono` is banned for dates/numbers — use `tabular-nums` on the system font.
- `text-outline` / `text-outline-variant` as text are banned (`#475569` muted and `#E2E8F0` respectively — the latter is ~1.2:1 on white). Use `text-on-surface-variant` for muted text.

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
- **Language:** English for titles, headings, and job data; simple Roman Urdu for value lines, buttons, and empty states. Never mix both in one sentence; never use the phrase `"sarkari naukri"` — and never the same word in the same slot (`"sarkari jobs"`, `"sarkari job"`, `"sarkari asami"`). Use "public sector jobs" / "government jobs". The institution sense (`"sarkari idare"`) is allowed only in the disclaimer sentence in §6.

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
- **Extended state:** read `deadline_changes` and render the Extended chip (§2) — an extended listing must never render as plain open/closing.
- **One card system:** every feed renders listings with `ListingCard`. No second or third card implementation for the same data (no side stripe bars, no invented cut-off times, no duplicate mobile/desktop renderings — a table scrolls horizontally on mobile instead of being re-rendered as mini-cards).

### Page width
- One width everywhere: `max-w-[1140px]`, mobile side padding `16px` (`px-4`), desktop `32px` (`md:px-8`). (`max-w-7xl` on settings/about/how-it-works was a second width — unified to 1140px.)

---

## 6. SEO, Performance & Trust Guardrails

- **LCP target:** ~1s on 3G/4G mid-range Android. Zero WebGL, zero scroll-scrubbed video, zero JS animation libraries on the feed.
- **Crawlability:** Semantic HTML (`<header>`, `<main>`, `<article>`, `<aside>`, `<footer>`), one `<h1>` per page, server-rendered App Router + ISR (`revalidate = 60`), JSON-LD (`Organization`, `WebSite`, `FAQPage`, `JobPosting` / `BreadcrumbList`), canonical URLs, `robots.ts`, `sitemap.ts`.
- **Meta:** every public page has a unique intent-aligned title + description, Open Graph + Twitter cards, and a canonical where applicable. No invented schema — `JobPosting` only where the API fields exist; never invent `numberOfCredits`, salaries, or seat counts.
- **Trust:** Every listing shows official source link + "Last checked" timestamp + PID number where known. Footer disclaimer on every page: *"DeadlineBell ek independent website hai, kisi sarkari idare se taaluq nahi. Hamesha official advert se confirm karein."*
- **"Last checked" — what the timestamps actually are (do not invent one):**
  - Hub/homepage headers: `Stats.last_scraped_at` / `HubSummary.last_scraped_at` — the last scrape time for that hub. Render as "Last checked {date}".
  - Detail page: `ListingDetail.updated_at` is the last row UPDATE (content change), not a check — render as "Last updated {date}" plus a "Verified" badge only when `verified` is true (a human checked the record against the source). The true per-listing check time is `last_verified_at`, which the API does not expose yet — that is a backend gap, not something the UI may fake.
  - Cards: no per-listing check time exists in `ListingSummary` — show nothing invented. `first_seen_at` may be shown as "First seen {date}".
  - Never render "Synced / Live / Gazette Synced / 100% Active" pills. A freshness claim without a timestamp is an invented claim.
- **No fake functionality:** every form, button, and toggle must call a real endpoint or show an honest unavailable state — never a false success. Real endpoints: `POST /v1/reports` (error reports), `PUT /v1/me/preferences` (settings save), `POST /v1/me/alerts/read` (inbox read/dismiss), `GET /v1/me/alerts` (inbox). No fake delays, no hardcoded defaults posed as the user's saved preferences, no prefilled marks/age/eligibility verdicts, no fake OTP digits, no fake email/lockscreen previews.
- **No invented numbers, ever:** no "100%" absolutes, no round-number claims, no unverified timings/fees/ratios, no stale hardcoded trackers/matrices/tables. Every factual claim needs a source link or it is deleted.
- **One primary filled button per screen section.** Sticky mobile bars are flat (white + top hairline), never shadowed or blurred, and never popups.

---

## 7. De-slop Pass 2 Rules (12 Dec 2026, video-guided)

Applied after "10 Ways to Prevent AI Slop in Your Frontend UIs" (Tom Is
Loading) + Refactoring UI principles + competitor check. Palette and logo
unchanged — the research-backed blue/amber identity stays; what changed is
how hierarchy is built.

- **Hierarchy by type, weight, colour, spacing — not containers.** Page
  sections are flat on the canvas. A bordered card is reserved for a real
  grouped unit (one listing, the urgency feed, an action panel). No
  cards-in-cards, no header/footer bands inside a card, no shaded tiles
  inside a bordered box.
- **One separation device per element.** A tinted status chip has no border.
  A listing has one boundary. A section has a hairline OR whitespace, not
  both plus a card.
- **Semantic colour tokens** (`globals.css`): `--color-urgent-*` (deadline
  risk), `--color-soon-*` (closing window), `--color-fresh-*` (new today),
  `--color-open-*`, `--color-closed-*`. Colour means state; category tiles
  and buttons do not each get a colour. Amber is the bell/reminder accent
  only — never a button fill, never text.
- **One primary filled action per screen section.** Apply/Alert is filled;
  reminder, share, download are bordered secondary; report/print are quiet
  text. Buttons are `rounded-lg`; pills are chips and filter toggles only.
- **No eyebrow labels above headings** ("Daily Circular Verification",
  "Verified Today", "Fast Action Hub" — all removed). If a count matters,
  it goes in the sentence or beside the heading as quiet text.
- **No redundant subheadings** that restate the heading. Keep functional
  labels (Last date, Official source) — high-stakes facts stay explicit.
- **Icons: one set (Lucide), sparingly.** No icon per heading, per fact row,
  or per list tile. Icons only where they speed recognition (status chip,
  bell, search, external link).
- **Listing row (not card):** category research (GMC/PakJobs/UrduPoint) —
  the native unit is a dense spec row. Flat on canvas, hairline divider,
  org + title + one meta line with the deadline bold (red when ≤3 days),
  chip only for exception states (urgent/closing/fresh/closed; "Open" is
  implied), whole row is the tap target (stretched link).
- **Apply button names its destination** ("Apply Online — ppsc.gop.pk"),
  never "Click Here". Fee guidance is explicit: official challan/PSID only,
  never a personal Easypaisa/JazzCash number.
- **Inputs always have a visible border** on the slate canvas (affordance);
  focus is one global 2px brand outline (`:focus-visible` in globals.css) —
  components do not invent focus rings.
- **Sticky mobile bars:** white + top hairline + one filled button. Never a
  full brand-colour bar, never translucent, never shadowed.
- **Radius:** one family — `rounded-lg` surfaces/controls, `rounded-full`
  chips/pills. No `rounded-md/xl/2xl`.

---

## 8. De-slop Pass 3 Rules (12 Dec 2026, full local QA audit)

Applied after the 47-defect audit + 94-item research checklist
(`~/workspace/lastbell/work/deslop3/`). Palette/logo unchanged — blue =
trust, amber = bell accent only; no cream/serif/sage "tasteful default".

- **One mobile bottom layer per route** (`src/lib/bottom-layer.ts`):
  browse = labelled bottom nav only (4 items, 64px + safe-area);
  detail (job/admission) = sticky action bar only (Apply names its host +
  Alert secondary, ≤64px + safe-area), nav unmounts; form/OTP/settings =
  neither. Alert CTAs on browse routes are in-flow end-of-page blocks,
  never a second fixed bar. Toasts queue one at a time ABOVE the single
  layer (`aria-live`); banners inline/dismissible; modal sheet replaces
  the layer. Main clearance = actual layer height (AppShell), so the
  footer is never hidden. Lifecycle tab bars are not sticky on mobile.
- **Honesty is a UI state, not copy.** A control that does not persist
  does not render: city/education/agency/gender/digest pickers were
  removed from settings + alert modal (backend `PreferenceIn` has no such
  fields; provinces/fields/age/experience only, "5+ saal" saves as 40,
  never null). Push is only called "Active" after a real
  `PushManager.subscribe` + `POST /v1/me/push-subscriptions` succeeds
  (`src/lib/push.ts`, push-only `/sw.js`, tag `lastbell-alerts`, no
  caching/PWA). Until `NEXT_PUBLIC_VAPID_PUBLIC_KEY` is set at build time
  the UI says push is coming and email is the active channel.
- **Client components never call the API directly.** Report, match-count
  and listing previews go through `/api/*` BFF routes; no browser-side
  `127.0.0.1` fallback. Server needs `API_INTERNAL_URL` in production
  (loud console error if missing). API outage ≠ empty feed: detail
  lookups throw on non-404 (error boundary), `/jobs` shows an explicit
  unavailable state, branded `not-found.tsx`, scoped `loading.tsx`
  skeletons that fill the viewport (no footer CLS).
- **Dialogs** use one primitive (`src/lib/use-dialog.ts`): focus enters,
  Tab traps, Esc closes, scroll locks, focus returns; triggers carry
  `aria-haspopup="dialog"`, drawer button `aria-expanded/controls`.
- **OTP is one input** (`OtpInput`): `type=text inputmode=numeric
  autocomplete=one-time-code`, paste/autofill work; revealed only after
  the code is sent; hero/sidebar forms verify in place (no stranded
  code). Form errors are wired (`role=alert`, `aria-invalid`,
  `aria-describedby`, `noValidate` + Roman Urdu messages, 16px inputs).
- **Every search input is labelled**; logo link has an accessible name at
  every width (mobile wordmark restored, search icon hidden <sm);
  heading order never skips (listing rows take `headingLevel`); touch
  targets ≥44px incl. footer; `prefers-reduced-motion` kill-switch;
  scroll-padding keeps focus clear of header/bottom layer.
- **SEO:** every per-page `openGraph`/`twitter` block includes the shared
  image (`src/lib/seo.ts`, `summary_large_image`) — job detail keeps its
  generated image; result descriptions ≤~150 chars; detail title capped,
  posts pluralised; `/jobs?q=…` is noindex + canonical `/jobs`.
- **Performance:** alert modal code-splits and loads on first open only;
  `prefetch={false}` on listing rows, hero chips, browse and footer
  links (home speculative fetches 37 → 13); CLS stays 0.
- **Tokens, not hex:** no hardcoded colour utilities in components
  (logo/OG-image inline styles excepted); emerald only as the Open-chip
  token family; eyebrow uppercase+tracking labels removed.

---

## 9. De-slop Pass 4 Rules (12 Dec 2026, layout-ambiguity audit)

Applied after the 26-defect audit (F/H/P/C/S) + case-study research +
Filipiuk *UI Design Principles* (`~/workspace/lastbell/work/deslop4/`).
Root cause fixed: 44px targets stretched boxes without re-aligning
non-interactive siblings, and every surface invented its own spacing model.

- **Separator dots are never layout items.** Footer legal row has no dots
  (gap spacing only). Meta rows either carry `·` inline in one text run
  (baseline by construction) or use an `aria-hidden`, `self-center`,
  `leading-none` span that cannot float if a sibling grows. A separator
  must never orphan at a wrap point.
- **Shared patterns, one model each** (`src/components/common/`):
  `Breadcrumb` (44px row, ChevronRight separators, `aria-current`,
  single-line scroll instead of wrap; pages place it first in the
  `py-5`/`gap-4` container so the H1 lands at the same y),
  `SectionHeader` (title + optional 44px action link, centred row —
  never baseline/end mixes), `FilterGroup`/`FilterPill` (label above
  pills, one `rounded-full` shape, active = filled + check +
  `aria-pressed`, counts in the label, zero-count disabled, clear-all
  separate), `EmptyState` (bordered, centred message + actions).
- **Header is three zones:** brand left, nav centred (`lg:` up; menu
  button below `lg`), actions right. Active nav = bold + amber underline
  + `aria-current`, never colour alone. One icon size (20px) in the bar;
  icon targets get hover backgrounds. Mobile has no search icon in the
  header by decision (brand + Alert + profile fill 360px); search lives
  in the drawer ("Search Vacancies") and the bottom-nav Jobs tab.
- **Footer hierarchy:** column headings white/bold, links muted
  (`on-primary-container`), every column ends with a "Sab … →" link,
  brand mark matches the header, one hairline bounds the columns above
  the legal row. No `mt-8` stacking on page padding.
- **Grouping by spacing ratio:** section gap (40/56px) > heading-to-
  content (16px) > within-heading (4–8px). Equal-height grids with
  unequal lists are banned for browse groups — CSS columns
  (`md:columns-2`, `break-inside-avoid`) put slack between groups, not
  inside them. Listing rows pin meta to the row bottom (`mt-auto`) so
  hairlines align across grid columns.
- **Filter vs label look:** interactive pills are outlined/filled with a
  check; status chips stay small filled labels. Sort (pills) and kind
  (segmented control) on /jobs are labelled and shaped differently.
  Sidebar = alert box + one quiet panel (hairline groups, 18px headings,
  flat FAQ), at most one filled action per panel.
- **Disclaimer placement:** verbatim text in the footer on every page;
  listing/hub/result surfaces do not repeat it. Content pages (about,
  how-it-works, privacy, terms, report-error) keep it as page content.
- **Alignment ship gate:** grayscale screenshots of header/footer/
  filters + overflow sweep 320–1440 + axe before push. Near-miss
  alignment (2–6px off) is a defect, not a style choice.
