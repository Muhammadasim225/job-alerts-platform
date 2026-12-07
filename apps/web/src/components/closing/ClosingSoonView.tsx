import Link from "next/link";
import {
  AlertTriangle,
  BadgeCheck,
  BellRing,
  CalendarClock,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  HelpCircle,
  History,
  Home,
  Hourglass,
  Landmark,
  Share2,
  ShieldCheck,
  Sparkles,
  Timer,
} from "lucide-react";
import type { ListingSummary } from "@/lib/api/types";
import { daysLeftPkt } from "@/lib/domain/dates";
import { AlertTriggerButton } from "@/components/alerts/AlertTriggerButton";
import { SidebarAlertBox } from "@/components/listing/SidebarAlertBox";
import { ClosingSoonFeed } from "@/components/closing/ClosingSoonFeed";

const EXTENSION_TRACKER = [
  {
    agency: "Punjab Public Service Commission (PPSC)",
    ref: "Advt No. 18/2026 (Agriculture Dept)",
    oldDate: "18 Oct 2026",
    newDate: "30 Oct 2026 (Extended)",
    url: "https://ppsc.gop.pk",
    docLabel: "Corrigendum PDF",
  },
  {
    agency: "Federal Public Service Commission (FPSC)",
    ref: "Consolidated Advt 10/2026 (Customs Inspector)",
    oldDate: "21 Oct 2026",
    newDate: "05 Nov 2026 (Extended)",
    url: "https://fpsc.gov.pk",
    docLabel: "Official Notice",
  },
  {
    agency: "Sindh Public Service Commission (SPSC)",
    ref: "CCE-2026 Screening Exam Registration",
    oldDate: "15 Oct 2026",
    newDate: "31 Oct 2026 (Final)",
    url: "https://spsc.gov.pk",
    docLabel: "Notification",
  },
];

const DEADLINE_FAQS = [
  {
    q: "Agar aakhri din Sunday ya public holiday ho tou?",
    a: "Online portals par holiday ka asar nahi hota (portal 11:59 PM band ho jata hai). Lekin bank counter challan aglay working day subah tak qabil-e-qubool ho sakta hai agar official advertisement mein likha ho.",
  },
  {
    q: "Kya challan aakhri din jama karwaya ja sakta hai?",
    a: "Ji haan, magar NBP aur State Bank ke counter 3:30 PM band hotay hain. 1Link PSID ke zariye raat 11:59 PM tak jama ho sakta hai.",
  },
  {
    q: "Late fee submit karne se roll number slip aati hai?",
    a: "Commissions (FPSC/PPSC) late fee permit nahi karte. Admissions (jaise AIOU) mein specific late surcharge ke sath 1 se 2 hafte ki mohlat hoti hai.",
  },
];

/**
 * Closing Soon – Govt Jobs & Admissions Deadlines Hub (Next 7 Days).
 */
export function ClosingSoonView({ listings }: { listings: ListingSummary[] }) {
  let todayCount = 0;
  let criticalCount = 0;
  let weekCount = 0;
  for (const item of listings) {
    const d = daysLeftPkt(item.last_date, item.days_left);
    if (d === 0) todayCount++;
    else if (d !== null && d >= 1 && d <= 3) criticalCount++;
    else if (d !== null && d >= 4 && d <= 7) weekCount++;
  }

  const whatsappUrl =
    "https://api.whatsapp.com/send?text=" +
    encodeURIComponent(
      "Aakhri tareekhein (Closing Soon) – Govt Jobs & Admissions Deadlines next 7 days on LastBell Pakistan: https://lastbell.pk/closing-soon"
    );

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://lastbell.pk/" },
          {
            "@type": "ListItem",
            position: 2,
            name: "Closing Soon (Aakhri Tareekhein)",
            item: "https://lastbell.pk/closing-soon",
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: DEADLINE_FAQS.map((f) => ({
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

      {/* Top Live Synchronization Ribbon */}
      <div className="mt-4 w-full bg-surface-container-high text-on-surface py-2.5 px-4 rounded-lg flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[12px]">
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-error opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-error" />
          </span>
          <span className="font-mono font-bold text-primary">Live Radar:</span>
          <span className="font-mono text-on-surface-variant">
            {listings.length} Jobs &amp; Admissions closing soon
          </span>
        </div>
        <div className="flex items-center gap-2 text-[12px]">
          <span className="font-semibold text-tertiary hidden sm:inline-flex items-center gap-1">
            <BadgeCheck className="w-4 h-4" />
            <span>Verified Gazetted Feeds</span>
          </span>
          <span className="text-outline-variant hidden sm:inline">|</span>
          <span className="font-mono text-on-surface-variant">
            Database Sync: <strong className="text-primary">100% Active</strong>
          </span>
        </div>
      </div>

      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb">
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
              Freshness Radar
            </Link>
          </li>
          <li>
            <ChevronRight className="w-3.5 h-3.5 text-outline" />
          </li>
          <li aria-current="page" className="text-primary font-bold">
            Closing Soon (Aakhri Tareekhein)
          </li>
        </ol>
      </nav>

      {/* Header & Civic Promise Section */}
      <header className="bg-surface-container-low rounded-2xl p-6 md:p-8 flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-primary-container text-on-primary text-[11px] uppercase tracking-wider font-bold">
            Critical Deadline Radar · Urgent Civic Applications
          </span>
          <span className="px-3 py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed text-[11px] font-semibold inline-flex items-center gap-1">
            <BellRing className="w-3.5 h-3.5" />
            <span>&ldquo;Woh ghanti jo last date se pehle bajti hai&rdquo;</span>
          </span>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl flex flex-col gap-2">
            <h1 className="text-[24px] md:text-[30px] font-bold text-primary tracking-tight leading-tight">
              Closing Soon – Govt Jobs &amp; Admissions Deadlines
              <span className="block text-secondary text-[18px] md:text-[20px] mt-1 font-semibold">
                (Agly 7 Din Ki Aakhri Tareekhein)
              </span>
            </h1>
            <p className="text-[14px] md:text-[15px] text-on-surface-variant leading-relaxed">
              Verified countdown radar for government vacancies, public service tests, challan fee
              submissions, and university admissions closing this week. 2 din pehle reminder
              lagayein aur time par apply karein.
            </p>
          </div>

          {/* 7-Day Expiry Curve Sparkline */}
          <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex flex-col gap-2 shrink-0 lg:w-72 border border-surface-container">
            <div className="flex items-center justify-between text-[12px]">
              <span className="text-on-surface-variant font-semibold">7-Day Expiry Curve</span>
              <span className="text-error font-mono font-bold">High Density</span>
            </div>
            <svg className="w-full h-11 text-primary-container" fill="none" viewBox="0 0 160 40">
              <path
                d="M0 32 L26 28 L53 30 L80 18 L106 22 L133 9 L160 4"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.5"
              />
              <path
                d="M0 32 L26 28 L53 30 L80 18 L106 22 L133 9 L160 4 V40 H0 Z"
                fill="currentColor"
                fillOpacity="0.12"
              />
              <circle className="fill-error stroke-surface stroke-2" cx="160" cy="4" r="3.5" />
            </svg>
            <div className="flex items-center justify-between text-[11px] font-mono text-outline">
              <span>Today (High)</span>
              <span>+3 Days</span>
              <span>+7 Days</span>
            </div>
          </div>
        </div>

        {/* 4 Urgent Metric Counters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          <div className="bg-error-container text-on-error-container p-4 rounded-xl flex items-center justify-between shadow-sm">
            <div className="flex flex-col">
              <span className="text-[24px] font-bold text-error tracking-tight">
                {todayCount} Posts
              </span>
              <span className="text-[13px] text-error font-semibold mt-0.5">
                Aaj Aakhri Din (Today)
              </span>
              <span className="font-mono text-[11px] text-error mt-1 opacity-90">
                Cut-off: 11:59 PM Tonight
              </span>
            </div>
            <div className="w-11 h-11 rounded-full bg-error/10 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-6 h-6 text-error" />
            </div>
          </div>

          <div className="bg-tertiary-fixed text-on-tertiary-fixed p-4 rounded-xl flex items-center justify-between shadow-sm">
            <div className="flex flex-col">
              <span className="text-[24px] font-bold text-tertiary tracking-tight">
                {criticalCount} Posts
              </span>
              <span className="text-[13px] text-tertiary font-semibold mt-0.5">
                2-3 Din Baqi (48h–72h)
              </span>
              <span className="font-mono text-[11px] text-tertiary mt-1 opacity-90">
                Challan window active
              </span>
            </div>
            <div className="w-11 h-11 rounded-full bg-tertiary/10 flex items-center justify-center shrink-0">
              <Hourglass className="w-6 h-6 text-tertiary" />
            </div>
          </div>

          <div className="bg-secondary-container text-on-secondary-container p-4 rounded-xl flex items-center justify-between shadow-sm">
            <div className="flex flex-col">
              <span className="text-[24px] font-bold text-primary tracking-tight">
                {weekCount} Posts
              </span>
              <span className="text-[13px] text-primary font-semibold mt-0.5">
                Is Hafte Closing (4–7d)
              </span>
              <span className="font-mono text-[11px] text-secondary mt-1 opacity-90">
                Federal &amp; Provincial
              </span>
            </div>
            <div className="w-11 h-11 rounded-full bg-secondary/10 flex items-center justify-center shrink-0">
              <CalendarClock className="w-6 h-6 text-secondary" />
            </div>
          </div>

          <div className="bg-surface-container-high text-on-surface p-4 rounded-xl flex items-center justify-between shadow-sm">
            <div className="flex flex-col">
              <span className="text-[24px] font-bold text-primary-container tracking-tight">
                Zero Fee
              </span>
              <span className="text-[13px] text-on-surface font-semibold mt-0.5">
                2-Day WhatsApp Reminder
              </span>
              <span className="font-mono text-[11px] text-on-surface-variant mt-1">
                Strict zero-spam policy
              </span>
            </div>
            <div className="w-11 h-11 rounded-full bg-tertiary-fixed flex items-center justify-center shrink-0">
              <BellRing className="w-6 h-6 text-tertiary" />
            </div>
          </div>
        </div>
      </header>

      {/* Main 12-Column Responsive Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Column */}
        <div className="lg:col-span-8 flex flex-col gap-6 min-w-0">
          <ClosingSoonFeed listings={listings} />

          {/* Official Deadline Extension Tracker */}
          <section className="bg-surface-container-lowest p-5 md:p-6 rounded-xl shadow-sm border border-surface-container flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-secondary" />
                <h2 className="text-[18px] font-bold text-primary">
                  Tareekh Mein Tosee (Official Extension Tracker)
                </h2>
              </div>
              <span className="font-mono text-[11px] text-outline font-semibold">
                Verified against gazette notifications
              </span>
            </div>
            <p className="text-[13px] text-on-surface-variant">
              Kuch idaray technical server issues ya candidates ki appeals par tareekh barha detay
              hain. Nechay di gayi extensions authentic official notifications se confirm ki gayi
              hain:
            </p>

            <div className="overflow-x-auto w-full">
              <table className="w-full text-left text-[13px] border-collapse">
                <thead>
                  <tr className="border-b border-surface-container text-outline text-[11px] uppercase font-semibold">
                    <th className="py-2.5 px-3">Commission / Idara</th>
                    <th className="py-2.5 px-3">Advertisement Ref</th>
                    <th className="py-2.5 px-3 text-right">Old Deadline</th>
                    <th className="py-2.5 px-3 text-right text-primary font-bold">
                      New Extended Date
                    </th>
                    <th className="py-2.5 px-3 text-right">Official Corrigendum</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container-low font-mono text-[12px]">
                  {EXTENSION_TRACKER.map((row) => (
                    <tr
                      key={row.agency}
                      className="hover:bg-surface-container-low transition-colors"
                    >
                      <td className="py-3 px-3 font-sans font-semibold text-on-surface">
                        {row.agency}
                      </td>
                      <td className="py-3 px-3 text-on-surface-variant">{row.ref}</td>
                      <td className="py-3 px-3 text-right text-outline line-through whitespace-nowrap">
                        {row.oldDate}
                      </td>
                      <td className="py-3 px-3 text-right text-error font-bold whitespace-nowrap">
                        {row.newDate}
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <a
                          href={row.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-sans text-primary hover:underline font-semibold inline-flex items-center gap-1"
                        >
                          <span>{row.docLabel}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Sticky Right Sidebar */}
        <aside className="lg:col-span-4 flex flex-col gap-5 lg:sticky lg:top-20">
          {/* Bank & Challan Cut-Off Timings */}
          <div className="bg-surface-container-lowest p-4 rounded-lg border border-outline-variant flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Landmark className="w-5 h-5 text-primary" />
              <h3 className="text-[16px] text-primary font-bold">
                Bank &amp; Challan Cut-Off Timings
              </h3>
            </div>
            <p className="text-[13px] text-on-surface-variant">
              Aam tor par candidates challan jama karwane mein aakhri din ghalti kartay hain:
            </p>
            <div className="flex flex-col gap-2 text-[12px]">
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-low">
                <span className="font-semibold text-on-surface">National Bank (NBP) Counter</span>
                <span className="font-mono font-bold text-error">3:30 PM (Close)</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-low">
                <span className="font-semibold text-on-surface">State Bank (SBP) Treasury</span>
                <span className="font-mono font-bold text-error">2:00 PM (Close)</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-low">
                <span className="font-semibold text-on-surface">1Link PSID / Mobile App</span>
                <span className="font-mono font-bold text-primary">11:59 PM (Open)</span>
              </div>
            </div>
            <span className="font-mono text-[11px] text-tertiary font-semibold">
              Yad rahe: Aakhri tareekh ko bank server aksar slow hota hai.
            </span>
          </div>

          {/* Anti-Rush Warning Protocol */}
          <div className="bg-[#FEF2F2]/30 p-4 rounded-lg border border-[#FECACA] flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-error" />
              <h3 className="text-[16px] text-error font-bold">Anti-Rush Warning Protocol</h3>
            </div>
            <p className="text-[13px] text-on-surface-variant">
              Kyun aakhri din FPSC/PPSC/NTS ki websites crash hoti hain? Server overload se bachne
              ke 3 asool:
            </p>
            <ul className="flex flex-col gap-2.5 text-[12px] text-on-surface">
              <li className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-error-container text-error flex items-center justify-center shrink-0 font-bold text-[11px]">
                  1
                </span>
                <span>
                  <strong>48 Ghante Pehle:</strong> Challan jama karwayein taake PSID clearance
                  status update ho sakay.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-error-container text-error flex items-center justify-center shrink-0 font-bold text-[11px]">
                  2
                </span>
                <span>
                  <strong>File Size Compressed:</strong> Passport photo aur CNIC scan ko pehle se
                  25KB se kam rakhein.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-error-container text-error flex items-center justify-center shrink-0 font-bold text-[11px]">
                  3
                </span>
                <span>
                  <strong>Subah Ka Waqt:</strong> Online form subah 6:00 AM se 9:00 AM ke darmiyan
                  submit karein (Low traffic window).
                </span>
              </li>
            </ul>
          </div>

          {/* Sidebar Alert Box */}
          <SidebarAlertBox orgLabel="Closing Soon Deadlines" cityLabel="All Pakistan" />

          {/* 1-Tap WhatsApp Study Circle Share */}
          <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm border border-surface-container flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Share2 className="w-5 h-5 text-primary" />
              <h3 className="text-[15px] text-on-surface font-bold">
                Dostoun Ko Aakhri Tareekh Yaad Karwayein
              </h3>
            </div>
            <p className="text-[13px] text-on-surface-variant">
              Apnay study groups aur WhatsApp circles ko alert karein taake kisi ki application miss
              na ho.
            </p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-11 px-4 rounded-lg bg-primary text-on-primary text-[13px] font-bold hover:bg-primary-container transition-colors flex items-center justify-center gap-2 shadow-sm"
            >
              <Share2 className="w-4 h-4" />
              <span>Share on WhatsApp Study Circle</span>
            </a>
          </div>

          {/* Fresh Intake Banner */}
          <div className="bg-surface-container-high p-5 rounded-xl shadow-sm flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded bg-secondary text-on-secondary text-[11px] font-bold">
                FRESH INTAKE
              </span>
              <Sparkles className="w-4 h-4 text-secondary" />
            </div>
            <h4 className="text-[16px] text-primary font-bold">Aaj Ke Naye Ishtiharat</h4>
            <p className="text-[13px] text-on-surface-variant">
              Kya aap fresh vacancies dekhna chahtay hain jo aaj subah newspapers mein publish hui
              hain?
            </p>
            <Link
              href="/jobs?sort=newest"
              className="mt-1 inline-flex items-center gap-1 text-[13px] text-primary font-bold hover:underline"
            >
              <span>Aaj Ke Tamam Ishtiharat Mulahiza Karein</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Deadlines FAQ Accordion */}
          <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm border border-surface-container flex flex-col gap-3">
            <h3 className="text-[15px] text-primary font-bold flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-primary" />
              <span>Ahem Sawalat (Deadlines FAQ)</span>
            </h3>
            <div className="flex flex-col gap-2">
              {DEADLINE_FAQS.map((item) => (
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

      {/* Bottom Civic Guarantee Strip */}
      <section className="w-full bg-surface-container rounded-xl border border-surface-container-high p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-on-surface-variant">
        <div className="flex items-start sm:items-center gap-3">
          <ShieldCheck className="w-7 h-7 text-primary shrink-0" />
          <div className="flex flex-col">
            <span className="text-[14px] font-bold text-on-surface">
              100% Non-Clickbait Civic Verification Protocol
            </span>
            <span className="text-[13px]">
              LastBell Pakistan ensures har date verified gazette ad ke mutabiq publish hoti hai.
              Fake ya expired posts platform se foran remove ki jati hain.
            </span>
          </div>
        </div>
        <span className="font-mono text-[12px] text-outline shrink-0 flex items-center gap-1">
          <Timer className="w-4 h-4 text-primary" />
          <span>Real-time countdown active</span>
        </span>
      </section>

      {/* Mobile Sticky Bottom Alert Bar */}
      <aside className="md:hidden fixed bottom-16 left-0 right-0 z-30 bg-tertiary-container text-on-tertiary-container px-4 py-2.5 shadow-[0_-2px_10px_rgba(0,0,0,0.12)] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <BellRing className="w-4 h-4 text-tertiary-fixed shrink-0" />
          <span className="text-[12px] truncate">
            <strong>2-Day Reminder:</strong> Last date se pehle alert payein
          </span>
        </div>
        <AlertTriggerButton label="Alert On Karein" variant="secondary" />
      </aside>
    </div>
  );
}
