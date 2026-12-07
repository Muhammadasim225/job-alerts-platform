import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BellRing,
  Building2,
  ChevronDown,
  ChevronRight,
  Fingerprint,
  Gavel,
  Home,
  Phone,
  ReceiptText,
  Ruler,
  Share2,
  Shield,
  ShieldCheck,
  Users,
} from "lucide-react";
import type { ListingSummary } from "@/lib/api/types";
import { AlertTriggerButton } from "@/components/alerts/AlertTriggerButton";
import { SidebarAlertBox } from "@/components/listing/SidebarAlertBox";
import { PoliceJobsFeed } from "@/components/police/PoliceJobsFeed";

const PHYSICAL_STANDARDS = [
  {
    force: "Punjab Police Constable",
    height: "5'7\" (M) / 5'2\" (F)",
    chest: '33" × 34.5"',
    running: "1.6 Km in 7m (M) / 10m (F)",
    education: "Matric (50%)",
    age: "18 - 22 Yrs",
  },
  {
    force: "Sindh Police Constable / SPU",
    height: "5'5\" (M) / 5'0\" (F)",
    chest: '33" × 34.5"',
    running: "1.6 Km in 8m (M) / 14m (F)",
    education: "Matriculation",
    age: "18 - 28 Yrs",
  },
  {
    force: "Punjab Traffic Warden (BPS-11)",
    height: "5'7\" (M) / 5'2\" (F)",
    chest: '33" × 34.5"',
    running: "1.6 Km in 7m (M) / 10m (F)",
    education: "Intermediate 2nd Div",
    age: "18 - 25 Yrs",
  },
  {
    force: "Balochistan Police Constable",
    height: "5'5\" (M) / 5'0\" (F)",
    chest: '31" × 32.5"',
    running: "1.6 Km in 7m (Male)",
    education: "Matriculation",
    age: "18 - 28 Yrs",
  },
  {
    force: "KP Police Elite Commando",
    height: "5'7\" (M) / 5'2\" (F)",
    chest: '33" × 34.5"',
    running: "1.6 Km in 7 Minutes",
    education: "Matriculation",
    age: "18 - 25 Yrs",
  },
];

const PROCESS_STEPS = [
  {
    step: "MARHALA 01",
    title: "Application Form & Challan",
    body: "Download form online or collect from District Police Lines for Rs. 50–100. Submit verified copies of Matric certificate, CNIC, and Domicile within deadline.",
  },
  {
    step: "MARHALA 02",
    title: "Physical Measurement (Qadd o Chhati)",
    body: "Official measurement boards take your height and chest expansion with calibrated calipers. Stamp on slip confirms clearance before track entry.",
  },
  {
    step: "MARHALA 03",
    title: "1.6 KM Endurance Running Test",
    body: "Male candidates run 1600 meters in 7–8 minutes; females get 10–14 minutes. Disqualification occurs immediately if time expires before crossing the marker.",
  },
  {
    step: "MARHALA 04",
    title: "Written Examination & Viva",
    body: "100-mark MCQ test conducted by testing agencies (NTS/PTS/BISE) covering English, Urdu, GK, Math, and Ethics, followed by psychological evaluation and interview.",
  },
];

const FAQS = [
  {
    q: "Punjab Police age relaxation kitni hai?",
    a: "Punjab Police Constable cadre ke liye aam tor par general age relaxation lagu nahi hoti (standard age 18-22 saal rehti hai). Albatta notified tribal ya border areas jese D.G. Khan aur Rajanpur ke candidates ke liye 18-25 saal ki limit di jati hai.",
  },
  {
    q: "Female candidates ke liye running test ka kya standard hai?",
    a: "Punjab Police aur Islamabad Police mein khawateen ko 1.6 km (1 mile) ka fasla 10 minutes mein pura karna hota hai. Sindh Police mein female candidates ko yeh fasla tay karne ke liye 14 minutes tak ka waqt diya jata hai.",
  },
  {
    q: "Police verification form aur character certificate kab submit karna hota hai?",
    a: "Shuruati darkhwast ke waqt sirf attested sanadat aur CNIC darkar hota hai. Written test aur viva pass karne ke baad final selection list aane par Special Branch aur local police station se character verification process shuru hota hai.",
  },
  {
    q: "Running test pass karne ke baad written exam ki tayyari kaise karein?",
    a: "Written exam Matric standard ka hota hai. Is mein English (20%), Urdu (20%), General Knowledge & Current Affairs (20%), Pakistan Studies & Islamiat (20%), aur Basic Math / Reasoning (20%) shamil hoti hain.",
  },
];

/**
 * Police & Law Enforcement Jobs 2026 Hub (Punjab, Sindh, Balochistan & KP).
 */
export function PoliceHubView({
  listings,
  total,
}: {
  listings: ListingSummary[];
  total: number;
}) {
  const whatsappUrl =
    "https://api.whatsapp.com/send?text=" +
    encodeURIComponent(
      "Police Jobs 2026 Pakistan – Recruitment Forms, Physical Standards & Deadlines on LastBell: https://lastbell.pk/police"
    );

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://lastbell.pk/" },
          { "@type": "ListItem", position: 2, name: "Jobs", item: "https://lastbell.pk/jobs" },
          {
            "@type": "ListItem",
            position: 3,
            name: "Police & Law Enforcement Jobs 2026",
            item: "https://lastbell.pk/police",
          },
        ],
      },
      {
        "@type": "HowTo",
        name: "4-Step Police Recruitment Process Guide",
        step: PROCESS_STEPS.map((s, idx) => ({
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
            <Link href="/jobs" className="hover:text-primary transition-colors">
              Jobs
            </Link>
          </li>
          <li>
            <ChevronRight className="w-3.5 h-3.5 text-outline" />
          </li>
          <li aria-current="page" className="text-primary font-bold truncate">
            Police &amp; Law Enforcement Jobs 2026
          </li>
        </ol>
      </nav>

      {/* Top Verification Pill */}
      <div className="w-full bg-surface-container-low rounded-lg p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[12px]">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-primary animate-pulse shrink-0" />
          <span className="text-on-surface-variant">
            Verified against Official CPO &amp; DIG Police Gazettes (punjabpolice.gov.pk &amp;
            sindhpolice.gov.pk)
          </span>
        </div>
        <div className="inline-flex items-center gap-1 self-start sm:self-auto bg-surface rounded-full px-3 py-0.5 shadow-sm text-[11px] font-semibold text-primary">
          <BadgeCheck className="w-3.5 h-3.5" />
          <span>Gazette Synced</span>
        </div>
      </div>

      {/* Hero Section */}
      <header className="bg-surface-container-lowest rounded-xl p-6 md:p-8 shadow-sm relative overflow-hidden border border-surface-container">
        <div className="relative z-10 max-w-4xl">
          <div className="inline-flex items-center gap-1.5 bg-secondary-container text-on-secondary-container px-3 py-1 rounded-full text-[11px] font-bold mb-3 uppercase tracking-wider">
            <Shield className="w-3.5 h-3.5" />
            <span>Radically Verified Law Enforcement &amp; Police Recruitment 2026</span>
          </div>
          <h1 className="text-[24px] md:text-[32px] font-bold text-on-surface mb-3 tracking-tight leading-tight">
            Police Jobs 2026 Pakistan – Punjab Police, Sindh Police, Balochistan &amp; KP
            Recruitment Online Apply
          </h1>
          <p className="text-[15px] text-on-surface-variant leading-relaxed">
            Verified recruitment notifications for Constable (BPS-07), Lady Constable, Driver
            Constable, Traffic Assistant / Traffic Warden (BPS-11), Wireless Operator, and Special
            Protection Unit (SPU). Direct official links for recruitment forms, physical test
            standards (height, chest &amp; 1.6km running time), and written test merit lists.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-4 pt-4 border-t border-surface-container text-[13px] font-semibold text-on-surface">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-primary" />
              100% Free Civic Service
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Fingerprint className="w-4 h-4 text-primary" />
              Biometric Verified Process
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BadgeCheck className="w-4 h-4 text-primary" />
              Provincial Police Cadres
            </span>
          </div>
        </div>
      </header>

      {/* Quick Stats Bar (4 Cards) */}
      <section aria-label="Key Recruitment Metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex items-start gap-3 border border-surface-container">
          <div className="w-10 h-10 rounded-lg bg-primary-container text-on-primary flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[18px] text-primary font-bold">{total} Synced</p>
            <p className="text-[12px] text-on-surface font-semibold">Police Notices</p>
            <p className="text-[11px] text-on-surface-variant">Punjab, Sindh, KP &amp; Balochistan</p>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex items-start gap-3 border border-surface-container">
          <div className="w-10 h-10 rounded-lg bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
            <Ruler className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[18px] text-on-surface font-bold">5&apos;7&quot; / 5&apos;2&quot;</p>
            <p className="text-[12px] text-on-surface font-semibold">Physical Standards</p>
            <p className="text-[11px] text-on-surface-variant">Min height male / female</p>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex items-start gap-3 border border-surface-container">
          <div className="w-10 h-10 rounded-lg bg-surface-container text-primary flex items-center justify-center shrink-0">
            <ReceiptText className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[18px] text-on-surface font-bold">Rs. 50 - 500</p>
            <p className="text-[12px] text-on-surface font-semibold">Standard Test Fee</p>
            <p className="text-[11px] text-on-surface-variant">Lines / NTS / PTS Challan</p>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex items-start gap-3 border border-surface-container bg-gradient-to-br from-surface-container-lowest to-tertiary-fixed/30">
          <div className="w-10 h-10 rounded-lg bg-tertiary text-on-tertiary flex items-center justify-center shrink-0">
            <BellRing className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[18px] text-tertiary font-bold">Free WA Alert</p>
            <p className="text-[12px] text-on-surface font-semibold">Instant Notification</p>
            <p className="text-[11px] text-on-surface-variant">Physical date &amp; roll slips</p>
          </div>
        </div>
      </section>

      {/* 2-Column Main Content + Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Column (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6 min-w-0">
          <PoliceJobsFeed listings={listings} />

          {/* Core Product Alert Hook Card */}
          <section className="bg-tertiary-fixed/30 rounded-xl p-5 md:p-6 shadow-sm flex items-start gap-4">
            <div className="w-11 h-11 rounded-full bg-tertiary text-on-tertiary flex items-center justify-center shrink-0">
              <BellRing className="w-6 h-6" />
            </div>
            <div className="flex-1 flex flex-col gap-2">
              <h2 className="text-[18px] text-on-tertiary-fixed font-bold">
                Police ya Forces ki kisi post par apply kiya hai?
              </h2>
              <p className="text-[13px] text-on-surface-variant">
                Physical test date, 1.6km running schedule, roll number slip aur written exam result
                ka free WhatsApp alert paayein.
              </p>
              <div className="pt-1">
                <AlertTriggerButton label="Free Police Alert Set Karein" variant="hero" />
              </div>
            </div>
          </section>

          {/* Standardized Physical Standards & Eligibility Comparison Matrix */}
          <section className="bg-surface-container-lowest p-5 md:p-6 rounded-xl shadow-sm border border-surface-container flex flex-col gap-4">
            <div>
              <h2 className="text-[19px] text-on-surface font-bold">
                Standardized Physical Standards &amp; Eligibility Comparison Matrix
              </h2>
              <p className="text-[13px] text-on-surface-variant mt-1">
                Challan jama karwane se pehle apna qadd, chhati aur running benchmark check karein.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[13px]">
                <thead>
                  <tr className="bg-surface-container-low text-on-surface-variant text-[11px] uppercase">
                    <th className="py-2.5 px-3 rounded-l-lg">Cadre / Force</th>
                    <th className="py-2.5 px-3">Min Height</th>
                    <th className="py-2.5 px-3">Chest (Male)</th>
                    <th className="py-2.5 px-3">Running Test</th>
                    <th className="py-2.5 px-3">Education</th>
                    <th className="py-2.5 px-3 rounded-r-lg text-right">Age Limit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container text-on-surface">
                  {PHYSICAL_STANDARDS.map((row) => (
                    <tr key={row.force} className="hover:bg-surface-container-low/50 transition-colors">
                      <td className="py-3 px-3 font-semibold text-primary">{row.force}</td>
                      <td className="py-3 px-3 font-mono">{row.height}</td>
                      <td className="py-3 px-3 font-mono">{row.chest}</td>
                      <td className="py-3 px-3">{row.running}</td>
                      <td className="py-3 px-3">{row.education}</td>
                      <td className="py-3 px-3 font-mono text-right">{row.age}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 4-Step Recruitment Process Guide */}
          <section className="bg-surface-container-lowest p-5 md:p-6 rounded-xl shadow-sm border border-surface-container flex flex-col gap-4">
            <h2 className="text-[19px] text-on-surface font-bold">
              4-Step Police Recruitment Process Guide (Marhala-war Rahnumai)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {PROCESS_STEPS.map((s) => (
                <div
                  key={s.step}
                  className="p-4 rounded-xl bg-surface-container-low flex flex-col gap-1.5"
                >
                  <span className="font-mono text-[12px] text-primary font-bold">{s.step}</span>
                  <h3 className="text-[15px] text-on-surface font-semibold">{s.title}</h3>
                  <p className="text-[13px] text-on-surface-variant leading-relaxed">{s.body}</p>
                </div>
              ))}
            </div>
          </section>

          {/* FAQ Accordion */}
          <section className="bg-surface-container-lowest p-5 md:p-6 rounded-xl shadow-sm border border-surface-container flex flex-col gap-4">
            <div>
              <h2 className="text-[19px] text-on-surface font-bold">
                Frequently Asked Questions (Ahem Sawalat)
              </h2>
              <p className="text-[12px] text-on-surface-variant mt-0.5">
                Common queries addressed according to Police Rules and provincial service regulations.
              </p>
            </div>
            <div className="flex flex-col gap-2.5">
              {FAQS.map((faq, idx) => (
                <details
                  key={faq.q}
                  open={idx === 0}
                  className="group bg-surface-container-low rounded-lg p-3.5 open:bg-surface-container transition-colors"
                >
                  <summary className="text-[14px] text-on-surface cursor-pointer list-none flex items-center justify-between gap-2 font-semibold">
                    <span>{faq.q}</span>
                    <ChevronDown className="w-4 h-4 shrink-0 group-open:rotate-180 transition-transform text-primary" />
                  </summary>
                  <p className="text-[13px] text-on-surface-variant mt-2.5 pt-2 border-t border-surface-container-highest/40 leading-relaxed">
                    {faq.a}
                  </p>
                </details>
              ))}
            </div>
          </section>
        </div>

        {/* Right Sticky Aside (4 cols) */}
        <aside className="lg:col-span-4 flex flex-col gap-4 lg:sticky lg:top-20">
          {/* Police CPO Helplines */}
          <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm border border-surface-container flex flex-col gap-3">
            <div className="flex items-center gap-2 text-primary">
              <Building2 className="w-5 h-5" />
              <h3 className="text-[17px] text-on-surface font-bold">Police CPO Helplines</h3>
            </div>
            <div className="flex flex-col gap-2.5">
              <div className="bg-surface-container-low p-3 rounded-lg flex flex-col gap-1">
                <span className="text-[11px] text-primary font-bold">
                  Central Police Office (CPO) Lahore
                </span>
                <p className="text-[12px] text-on-surface-variant">
                  Old Anarkali, Church Road, Lahore
                </p>
                <div className="flex items-center gap-1.5 font-mono text-[13px] text-on-surface mt-0.5">
                  <Phone className="w-3.5 h-3.5 text-primary" />
                  <span>Helpline: 1787 / 042-99213000</span>
                </div>
              </div>
              <div className="bg-surface-container-low p-3 rounded-lg flex flex-col gap-1">
                <span className="text-[11px] text-primary font-bold">
                  Central Police Office (CPO) Karachi
                </span>
                <p className="text-[12px] text-on-surface-variant">
                  I.I. Chundrigar Road, Karachi
                </p>
                <div className="flex items-center gap-1.5 font-mono text-[13px] text-on-surface mt-0.5">
                  <Phone className="w-3.5 h-3.5 text-primary" />
                  <span>Helpline: 1915 / 021-99212668</span>
                </div>
              </div>
            </div>
          </div>

          <SidebarAlertBox orgLabel="Police & Forces" cityLabel="Pakistan" />

          {/* WhatsApp Share */}
          <div className="bg-surface-container-lowest p-4 rounded-lg border border-outline-variant flex flex-col gap-2.5">
            <h3 className="text-[16px] font-bold text-on-surface">Share with Aspirants</h3>
            <p className="text-[13px] text-on-surface-variant">
              Police Constable, Traffic Warden aur SPU physical test dates ki notification apne
              WhatsApp groups mein share karein.
            </p>
            <a
              href={whatsappUrl}
              rel="noopener noreferrer"
              target="_blank"
              className="h-11 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[13px] font-semibold flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <Share2 className="w-4 h-4" />
              <span>WhatsApp Group par Share Karein</span>
            </a>
          </div>

          {/* Statutory Commissions */}
          <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm border border-surface-container flex flex-col gap-2">
            <h3 className="text-[16px] text-on-surface font-bold">
              Statutory Commissions &amp; Boards
            </h3>
            <div className="flex flex-col divide-y divide-surface-container text-[13px] text-on-surface">
              {[
                { href: "/ppsc/result", label: "Punjab Public Service (PPSC)" },
                { href: "/spsc/result", label: "Sindh Public Service (SPSC)" },
                { href: "/fpsc/result", label: "Federal Public Service (FPSC)" },
                { href: "/kppsc/result", label: "Khyber Pakhtunkhwa PSC (KPPSC)" },
                { href: "/bpsc/result", label: "Balochistan PSC (BPSC)" },
                { href: "/nts/result", label: "National Testing Service (NTS)" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="py-2.5 flex items-center justify-between hover:text-primary transition-colors"
                >
                  <span>{item.label}</span>
                  <ArrowRight className="w-4 h-4 text-on-surface-variant" />
                </Link>
              ))}
            </div>
          </div>

          {/* Anti-Fraud Advisory */}
          <div className="bg-surface-container rounded-xl p-4 flex flex-col gap-1.5 text-on-surface">
            <div className="flex items-center gap-1.5 text-primary font-bold text-[12px]">
              <Gavel className="w-4 h-4" />
              <span>Civic Anti-Fraud Advisory</span>
            </div>
            <p className="text-[12px] text-on-surface-variant leading-relaxed">
              LastBell is an independent civic utility. Never pay any fee or bribe to agents or
              sifarish touts. Report suspicious activity to Helpline 1787 (Punjab) or 1915 (Sindh).
            </p>
          </div>
        </aside>
      </div>

      {/* Mobile Sticky Bottom Alert Bar */}
      <div className="md:hidden fixed bottom-16 inset-x-0 z-30 px-4 py-2 bg-primary text-on-primary shadow-[0_-3px_12px_rgba(0,0,0,0.12)] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <BellRing className="w-5 h-5 text-tertiary-fixed shrink-0" />
          <div className="min-w-0">
            <p className="text-[12px] font-bold leading-tight truncate">Police &amp; Forces Alert</p>
            <p className="text-[11px] text-primary-fixed truncate">Running &amp; test date khabar</p>
          </div>
        </div>
        <AlertTriggerButton label="Alert Lagayein" variant="hero" />
      </div>
    </div>
  );
}
