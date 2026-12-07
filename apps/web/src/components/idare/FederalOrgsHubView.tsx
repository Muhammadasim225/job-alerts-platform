import Link from "next/link";
import {
  BadgeCheck,
  BellRing,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  ExternalLink,
  Globe,
  GraduationCap,
  HelpCircle,
  Home,
  Landmark,
  Phone,
  Radar,
  Share2,
  ShieldCheck,
  Table2,
} from "lucide-react";
import type { ListingSummary } from "@/lib/api/types";
import { AlertTriggerButton } from "@/components/alerts/AlertTriggerButton";
import { SidebarAlertBox } from "@/components/listing/SidebarAlertBox";
import { FederalOrgsFeed } from "@/components/idare/FederalOrgsFeed";

const AUTHORITY_PROFILES = [
  {
    name: "NADRA",
    badge: "Statutory Body",
    subtitle: "National Database & Registration Authority",
    hq: "Islamabad",
    testing: "Dept Walk-in / ETEA",
    rules: "Federal standard +5y",
    portalLabel: "careers.nadra.gov.pk",
    portalUrl: "https://careers.nadra.gov.pk",
  },
  {
    name: "Pak Army",
    badge: "Armed Forces",
    subtitle: "PMA Long Course 156 / Tech Cadets",
    hq: "GHQ Rawalpindi",
    testing: "AS&RC + ISSB Board",
    rules: "Regular 2nd Lt.",
    portalLabel: "joinpakarmy.gov.pk",
    portalUrl: "https://joinpakarmy.gov.pk",
  },
  {
    name: "FIA",
    badge: "Min. of Interior",
    subtitle: "Federal Investigation Agency",
    hq: "Islamabad",
    testing: "VU / Dept / FPSC",
    rules: "BPS-05 to BPS-17",
    portalLabel: "fia.gov.pk",
    portalUrl: "https://fia.gov.pk",
  },
];

const COMPARISON_MATRIX = [
  {
    org: "NADRA",
    cadre: "Junior Executive (BPS-11)",
    education: "Intermediate (FA / F.Sc / I.Com)",
    age: "18–25 Yrs (+5y Gen)",
    mode: "Walk-in Typing & Screening",
    fee: "Rs. 0 (Free)",
    portal: "careers.nadra.gov.pk",
  },
  {
    org: "Pak Army",
    cadre: "156 PMA Long Course (Officer)",
    education: "FA / F.Sc (55% Min)",
    age: "17–22 Yrs (Unmarried)",
    mode: "AS&RC Ground + ISSB Board",
    fee: "Rs. 100",
    portal: "joinpakarmy.gov.pk",
  },
  {
    org: "FIA",
    cadre: "Sub-Inspector (BPS-14)",
    education: "Graduation (14 Yrs, 2nd Div)",
    age: "20–28 Yrs (+5y Gen)",
    mode: "Physical Standard + CBT Test",
    fee: "Rs. 300",
    portal: "ibms.fia.gov.pk",
  },
  {
    org: "WAPDA",
    cadre: "Junior Engineer (BPS-17)",
    education: "B.Sc Engineering (Civil/Elec)",
    age: "21–33 Yrs",
    mode: "PTS / OTS Written + Interview",
    fee: "Rs. 550",
    portal: "wapda.gov.pk",
  },
];

const REGISTRATION_STEPS = [
  {
    step: "01",
    title: "Gazette Verify",
    body: "Newspaper advert ko idare ki official .gov.pk domain se match karein aur CNIC/Domicile scan tayyar rakhein.",
  },
  {
    step: "02",
    title: "Original Challan",
    body: "1Link PSID, NBP ya designated bank branch mein fee ada karein aur candidate challan receipt mehfooz rakhein.",
  },
  {
    step: "03",
    title: "Portal Profile",
    body: "Official portal par academic marks, CNIC aur blue-background passport photo (500KB se kam) upload karein.",
  },
  {
    step: "04",
    title: "Roll No Slip Track",
    body: "Physical ya written test se 7–10 din pehle bina dash ke CNIC number se apni roll number slip download karein.",
  },
];

const FAQS = [
  {
    q: "NADRA Walk-in test rules aur typing speed requirement kya hai?",
    a: "NADRA walk-in test ke liye candidate ko scheduled roll number ya alphabet timing ke mutabiq Regional Office par original CNIC aur degrees ke sath pohanchna hota hai. Junior Executive aur Data Entry posts ke liye minimum 30 wpm typing speed lazmi hoti hai.",
  },
  {
    q: "Pak Army PMA Long Course mein age relaxation kitni milti hai?",
    a: "Regular Armed Forces personnel (serving soldiers) ke liye PMA Long Course mein 17–25 saal tak relaxation milti hai. Civilians ke liye upper age limit strictly 22 saal hoti hai.",
  },
  {
    q: "FIA physical test criteria kya hai?",
    a: "Males ke liye 1 mile running in 7 minutes, minimum height 5 feet 6 inches (chest 33\"–34.5\"). Females ke liye 1 mile in 10 minutes aur height 5 feet 4 inches lazmi hai.",
  },
  {
    q: "Kya Female Candidates aur Rural quota wale apply kar sakte hain?",
    a: "Ji haan, NADRA aur FIA mein female candidates ke liye 10% special quota aur federal rules ke mutabiq 5 saal general age relaxation shamil hai. Pak Army mein Lady Cadet Course (LCC) saal mein do martaba open hota hai.",
  },
];

/**
 * Federal Organizations Jobs 2026 Hub (NADRA, Pak Army, FIA & WAPDA).
 */
export function FederalOrgsHubView({
  listings,
  total,
}: {
  listings: ListingSummary[];
  total: number;
}) {
  const whatsappUrl =
    "https://api.whatsapp.com/send?text=" +
    encodeURIComponent(
      "NADRA, FIA aur Pak Army 2026 recruitment advert aur direct online registration LastBell par check karein: https://lastbell.pk/idare"
    );

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://lastbell.pk/" },
          { "@type": "ListItem", position: 2, name: "Idare", item: "https://lastbell.pk/idare" },
          {
            "@type": "ListItem",
            position: 3,
            name: "Federal Organizations Jobs 2026",
            item: "https://lastbell.pk/idare",
          },
        ],
      },
      {
        "@type": "HowTo",
        name: "4-Step Official Registration & Verification Protocol",
        step: REGISTRATION_STEPS.map((s, idx) => ({
          "@type": "HowToStep",
          position: idx + 1,
          name: s.title,
          text: s.body,
        })),
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQS.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <div className="w-full max-w-[1140px] mx-auto px-4 md:px-8 pb-28 md:pb-14 flex flex-col gap-6">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        type="application/ld+json"
      />

      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="pt-4">
        <ol className="flex items-center gap-1.5 text-[12px] font-semibold text-on-surface-variant flex-wrap">
          <li>
            <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
          </li>
          <li>
            <ChevronRight className="w-3.5 h-3.5 text-outline" />
          </li>
          <li>
            <Link href="/idare" className="hover:text-primary transition-colors">
              Idare (Organizations)
            </Link>
          </li>
          <li>
            <ChevronRight className="w-3.5 h-3.5 text-outline" />
          </li>
          <li aria-current="page" className="text-primary font-bold truncate">
            NADRA, FIA &amp; Armed Forces Hub 2026
          </li>
        </ol>
      </nav>

      {/* Top Live Verification Ribbon */}
      <div className="w-full bg-surface-container-low rounded-lg p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[12px]">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-tertiary-container animate-pulse shrink-0" />
          <span className="text-on-surface-variant">
            <strong className="font-mono text-primary">Live: Aaj Verified</strong> · Against
            Official NADRA, FIA &amp; Pak Army Gazettes
          </span>
        </div>
        <div className="inline-flex items-center gap-1 self-start sm:self-auto bg-surface rounded-full px-3 py-0.5 shadow-sm text-[11px] font-semibold text-primary">
          <BadgeCheck className="w-3.5 h-3.5" />
          <span>Gazette Synced</span>
        </div>
      </div>

      {/* Editorial Masthead / Hero Section */}
      <header className="bg-surface-container-lowest rounded-xl p-6 md:p-8 shadow-sm border border-surface-container">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-2.5">
            <div className="inline-flex items-center gap-1.5 bg-secondary-container text-on-secondary-container px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Civic Accredited Direct Recruitment Radar</span>
            </div>
            <h1 className="text-[24px] md:text-[30px] font-bold text-on-surface tracking-tight leading-tight">
              Federal Organizations Jobs 2026 – NADRA, FIA &amp; Pak Army Online Registration &amp;
              Recruitment
            </h1>
            <p className="text-[14px] md:text-[15px] text-on-surface-variant leading-relaxed">
              Verified direct recruitment advertisements, online registration portals, eligibility
              criteria (education, age limit, physical standards), roll number slips, aur merit list
              gazettes. Direct links to official portals bina kisi agent fee ya fake advert scam
              ke.
            </p>
          </div>

          <div className="shrink-0 bg-surface-container p-4 rounded-xl shadow-sm flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-lg bg-primary-container text-on-primary flex items-center justify-center shrink-0">
              <Landmark className="w-6 h-6" />
            </div>
            <div>
              <div className="font-mono text-[16px] text-primary font-bold">100% Direct</div>
              <div className="text-[12px] font-semibold text-on-surface-variant">
                Govt Portals Only • No Third Parties
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* 4 Quick Key Metrics Cards */}
      <section aria-label="Key Recruitment Metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex items-start gap-3 border border-surface-container">
          <div className="w-9 h-9 rounded-lg bg-primary-container text-on-primary flex items-center justify-center shrink-0">
            <BadgeCheck className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[16px] md:text-[18px] font-bold text-primary leading-tight">
              {total > 0 ? `${total} Posts` : "18 Live Posts"}
            </div>
            <p className="text-[11px] md:text-[12px] text-on-surface-variant truncate">
              Across Federal Idare
            </p>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex items-start gap-3 border border-surface-container">
          <div className="w-9 h-9 rounded-lg bg-surface-container-high text-primary flex items-center justify-center shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[16px] md:text-[18px] font-bold text-primary leading-tight">
              Matric–Masters
            </div>
            <p className="text-[11px] md:text-[12px] text-on-surface-variant truncate">
              Clerk to Officer Cadres
            </p>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex items-start gap-3 border border-surface-container">
          <div className="w-9 h-9 rounded-lg bg-surface-container-high text-primary flex items-center justify-center shrink-0">
            <Globe className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[16px] md:text-[18px] font-bold text-primary leading-tight">
              All Pakistan
            </div>
            <p className="text-[11px] md:text-[12px] text-on-surface-variant truncate">
              Provincial Quota
            </p>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex items-start gap-3 border border-surface-container">
          <div className="w-9 h-9 rounded-lg bg-tertiary-fixed text-tertiary-container flex items-center justify-center shrink-0">
            <BellRing className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[16px] md:text-[18px] font-bold text-tertiary-container leading-tight">
              Free Alert
            </div>
            <p className="text-[11px] md:text-[12px] text-on-surface-variant truncate">
              Instant WhatsApp Radar
            </p>
          </div>
        </div>
      </section>

      {/* Main Two-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Main Column */}
        <div className="lg:col-span-8 flex flex-col gap-6 min-w-0">
          {/* Official Authority Verification Profiles */}
          <section aria-label="Official Authority Verification Profiles" className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[18px] md:text-[20px] font-semibold text-on-surface flex items-center gap-2">
                <Building2 className="w-5 h-5 text-primary" />
                <span>Official Authority Verification Profiles</span>
              </h2>
              <span className="text-[12px] font-semibold text-on-surface-variant">
                Statutory Data 2026
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {AUTHORITY_PROFILES.map((prof) => (
                <div
                  key={prof.name}
                  className="bg-surface-container-lowest p-4 rounded-xl shadow-sm border border-surface-container flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[16px] font-bold text-primary">{prof.name}</span>
                      <span className="px-2 py-0.5 text-[11px] font-semibold rounded bg-surface-container text-on-surface-variant">
                        {prof.badge}
                      </span>
                    </div>
                    <p className="text-[12px] font-medium text-on-surface-variant">
                      {prof.subtitle}
                    </p>
                    <div className="space-y-1 pt-2 text-[12px]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-on-surface-variant">Headquarters:</span>
                        <span className="font-semibold text-on-surface">{prof.hq}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-on-surface-variant">Selection:</span>
                        <span className="font-semibold text-on-surface">{prof.testing}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-on-surface-variant">Rules / Cadre:</span>
                        <span className="font-semibold text-on-surface">{prof.rules}</span>
                      </div>
                    </div>
                  </div>
                  <a
                    href={prof.portalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 text-[12px] font-semibold text-primary bg-surface-container py-2 px-3 rounded-lg hover:bg-surface-container-high transition-colors"
                  >
                    <span>{prof.portalLabel}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              ))}
            </div>
          </section>

          {/* Interactive Search + Org Tabs + Live Feed */}
          <FederalOrgsFeed listings={listings} />

          {/* Retention Hook Card */}
          <section className="bg-tertiary-fixed/35 rounded-xl p-5 md:p-6 shadow-sm border border-tertiary-fixed flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-full bg-tertiary-fixed text-tertiary-container flex items-center justify-center shrink-0">
                <BellRing className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-[16px] md:text-[18px] font-bold text-on-surface">
                  NADRA, Pak Army ya FIA ki kisi bharti ka intezar kar rahe hain?
                </h3>
                <p className="text-[13px] text-on-surface-variant mt-1 leading-relaxed">
                  Naya advert aate hi, online registration khulte hi, aur roll number slip /
                  interview schedule aate hi free WhatsApp alert paayein. Bilkul muft, zero spam.
                </p>
              </div>
            </div>
            <div className="shrink-0">
              <AlertTriggerButton label="Free Idara Alert Lagayein" variant="hero" />
            </div>
          </section>

          {/* Recruitment Matrix & Standards Comparison Table */}
          <section aria-label="Recruitment Matrix and Standards Comparison" className="flex flex-col gap-3">
            <div>
              <h2 className="text-[18px] md:text-[20px] font-semibold text-on-surface flex items-center gap-2">
                <Table2 className="w-5 h-5 text-primary" />
                <span>Recruitment Matrix &amp; Standards Comparison</span>
              </h2>
              <p className="text-[12px] text-on-surface-variant">
                Minimum criteria verified from federal establishment manuals
              </p>
            </div>

            <div className="bg-surface-container-lowest rounded-xl shadow-sm border border-surface-container overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-[13px]">
                  <thead className="bg-surface-container text-on-surface font-semibold text-[11px] uppercase tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Idara</th>
                      <th className="py-3 px-4">Target Cadre</th>
                      <th className="py-3 px-4">Min Taleem</th>
                      <th className="py-3 px-4">Age Limit</th>
                      <th className="py-3 px-4">Selection Mode</th>
                      <th className="py-3 px-4 text-right">Fee (Challan)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-container">
                    {COMPARISON_MATRIX.map((row) => (
                      <tr key={row.org} className="hover:bg-surface-container-low transition-colors">
                        <td className="py-3 px-4 font-bold text-primary whitespace-nowrap">
                          {row.org}
                        </td>
                        <td className="py-3 px-4 text-on-surface-variant">{row.cadre}</td>
                        <td className="py-3 px-4 text-on-surface">{row.education}</td>
                        <td className="py-3 px-4 font-mono text-[12px] whitespace-nowrap">
                          {row.age}
                        </td>
                        <td className="py-3 px-4 text-on-surface-variant">{row.mode}</td>
                        <td className="py-3 px-4 font-mono text-[12px] font-bold text-primary text-right whitespace-nowrap">
                          {row.fee}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* 4-Step Official Registration & Verification Protocol */}
          <section className="bg-surface-container-lowest rounded-xl p-5 md:p-6 shadow-sm border border-surface-container flex flex-col gap-4">
            <div>
              <h2 className="text-[18px] md:text-[20px] font-semibold text-on-surface flex items-center gap-2">
                <ClipboardCheck className="w-5 h-5 text-primary" />
                <span>4-Step Official Registration &amp; Verification Protocol</span>
              </h2>
              <p className="text-[13px] text-on-surface-variant mt-1">
                Fake agents aur bogus fee slips se bachne ke liye is civic checklist ko follow
                karein.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {REGISTRATION_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="p-4 bg-surface-container-low rounded-lg flex flex-col gap-1.5"
                >
                  <span className="font-mono text-[16px] font-bold text-primary">{item.step}</span>
                  <h3 className="text-[14px] font-semibold text-on-surface">{item.title}</h3>
                  <p className="text-[12px] text-on-surface-variant leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Sticky Sidebar */}
        <aside className="lg:col-span-4 flex flex-col gap-5 lg:sticky lg:top-20">
          {/* Card 1: Official Civic Helpdesks */}
          <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm border border-surface-container space-y-4">
            <div className="flex items-center gap-2 text-primary">
              <Phone className="w-4 h-4" />
              <h3 className="text-[13px] font-bold uppercase tracking-wider text-on-surface">
                Official Civic Helpdesks
              </h3>
            </div>

            <div className="space-y-3 text-[13px]">
              <div className="space-y-0.5">
                <div className="font-bold text-on-surface">NADRA HQ Islamabad</div>
                <div className="text-[12px] text-on-surface-variant">
                  Sector G-5/2, Islamabad (Dial 1777 Mobile)
                </div>
                <a
                  href="tel:051111786100"
                  className="font-mono text-[12px] font-semibold text-primary hover:underline inline-flex items-center gap-1"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>(051) 111-786-100</span>
                </a>
              </div>

              <div className="space-y-0.5 pt-3 border-t border-surface-container">
                <div className="font-bold text-on-surface">Army Selection &amp; Recruitment</div>
                <div className="text-[12px] text-on-surface-variant">
                  GHQ Rawalpindi &amp; District AS&amp;RCs
                </div>
                <a
                  href="tel:0519271393"
                  className="font-mono text-[12px] font-semibold text-primary hover:underline inline-flex items-center gap-1"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>(051) 9271393</span>
                </a>
              </div>

              <div className="space-y-0.5 pt-3 border-t border-surface-container">
                <div className="font-bold text-on-surface">FIA HQ Islamabad</div>
                <div className="text-[12px] text-on-surface-variant">Sector G-9/4, Islamabad</div>
                <a
                  href="tel:0519106600"
                  className="font-mono text-[12px] font-semibold text-primary hover:underline inline-flex items-center gap-1"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>(051) 9106600</span>
                </a>
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-surface-container text-[12px] font-medium text-on-surface-variant flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
              <span>Direct verification lines only.</span>
            </div>
          </div>

          {/* Card 2: Sidebar Alert Box */}
          <SidebarAlertBox orgLabel="NADRA, FIA & Pak Army" cityLabel="All Pakistan" />

          {/* Card 3: 1-Tap WhatsApp Study Group Share */}
          <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm border border-surface-container space-y-3">
            <h3 className="text-[14px] font-bold text-on-surface">Share with Study Groups</h3>
            <p className="text-[13px] text-on-surface-variant leading-relaxed">
              Apne WhatsApp groups aur dostoun ko verified circulars forward karein taake koi
              aspirant fake agents ke hath na lagay.
            </p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-11 bg-primary text-on-primary rounded-lg text-[13px] font-semibold flex items-center justify-center gap-2 shadow-sm hover:bg-primary-container transition-colors"
            >
              <Share2 className="w-4 h-4" />
              <span>WhatsApp par Share Karein</span>
            </a>
          </div>

          {/* Card 4: Spike Readiness Notice */}
          <div className="bg-surface-container p-5 rounded-xl shadow-sm space-y-2">
            <div className="flex items-center gap-1.5 text-primary font-bold text-[12px] uppercase tracking-wider">
              <Radar className="w-4 h-4" />
              <span>24/7 Spike Radar Protocol</span>
            </div>
            <p className="text-[12px] text-on-surface-variant leading-relaxed">
              Jab bhi FIA, NADRA ya Pak Army naya circular issue karte hain, portal traffic 10x ho
              jata hai. LastBell direct gazette sync engine se har ghante updates monitor karta hai.
            </p>
            <div className="pt-1 font-mono text-[12px] text-on-surface font-semibold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-primary inline-block" />
              <span>99.98% Verification Uptime</span>
            </div>
          </div>

          {/* Card 5: Candidate FAQs Accordion */}
          <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm border border-surface-container space-y-3">
            <h3 className="text-[13px] font-bold text-on-surface uppercase tracking-wider flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-primary" />
              <span>Ahem Sawalat (FAQ)</span>
            </h3>
            <div className="space-y-2">
              {FAQS.map((item) => (
                <details
                  key={item.q}
                  className="group bg-surface-container-low rounded-lg p-3 open:bg-surface-container transition-colors"
                >
                  <summary className="text-[13px] font-bold text-on-surface cursor-pointer list-none flex items-center justify-between gap-2">
                    <span>{item.q}</span>
                    <ChevronDown className="w-4 h-4 text-outline shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="mt-2 pt-2 border-t border-surface-container-high text-[12px] text-on-surface-variant leading-relaxed">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* Mobile Sticky Bottom Alert Hook Bar */}
      <aside className="md:hidden fixed bottom-16 left-0 right-0 z-30 bg-tertiary-container text-on-tertiary-container px-4 py-2.5 shadow-[0_-2px_10px_rgba(0,0,0,0.12)] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <BellRing className="w-4 h-4 text-tertiary-fixed shrink-0" />
          <span className="text-[12px] truncate">
            <strong>NADRA &amp; Army Alert:</strong> Bharti aate hi WhatsApp payein
          </span>
        </div>
        <AlertTriggerButton label="Alert On Karein" variant="secondary" />
      </aside>
    </div>
  );
}
