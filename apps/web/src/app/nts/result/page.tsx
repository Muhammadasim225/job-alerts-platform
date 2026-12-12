import type { Metadata } from "next";
import { OG_IMAGE, OG_IMAGE_URL } from "@/lib/seo";
import Link from "next/link";
import {
  BadgeCheck,
  BellRing,
  ChevronDown,
  ChevronRight,
  Clock,
  CreditCard,
  Database,
  ExternalLink,
  Headset,
  Share2,
} from "lucide-react";
import { getListings } from "@/lib/api/client";
import { AlertTriggerButton } from "@/components/alerts/AlertTriggerButton";
import { SidebarAlertBox } from "@/components/listing/SidebarAlertBox";
import { NtsResultFeed } from "@/components/nts/NtsResultFeed";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://lastbell.pk";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "NTS Result 2026 – Check by CNIC & Merit List",
  description:
    "National Testing Service (NTS) official results, scorecards, answer keys and interview merit lists — check by 13-digit CNIC.",
  alternates: { canonical: `${SITE_URL}/nts/result` },
  openGraph: {
    title: "NTS Result 2026 – Check by CNIC & Merit List",
    description: "NTS active projects results, answer keys and merit lists — the official way to check them.",
    url: `${SITE_URL}/nts/result`,
    type: "website",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    images: [OG_IMAGE_URL],
    title: "NTS Result 2026 – Check by CNIC & Merit List",
    description: "Official NTS results, answer keys, CNIC scorecard lookup and merit alerts.",
  },
};

const RESULT_STEPS = [
  {
    n: "1",
    title: "Open Portal",
    body: "NTS ki official website nts.org.pk open karein aur top menu mein 'Results' tab par click karein.",
  },
  {
    n: "2",
    title: "Select Project",
    body: "Apna mutalliqa department ya test project select karein (e.g. WAPDA, DRAP, NAT ya Rescue 1122).",
  },
  {
    n: "3",
    title: "CNIC (No Dash)",
    body: "Apna 13-hanso ka CNIC baghair dash (-) ke darj karein (masalan 35201XXXXXXX).",
  },
  {
    n: "4",
    title: "Captcha Code",
    body: "Screen par diya gaya security code / captcha darj kar ke 'Search' button click karein.",
  },
  {
    n: "5",
    title: "Result Card",
    body: "Total marks, obtained marks, percentile score check karein aur official scorecard PDF download kar lein.",
  },
];

const FAQS = [
  {
    q: 'Agar result check karne par "Record Not Found" aaye to kya karein?',
    a: "Pehlay confirm karein ke CNIC baghair kisi dash (-) ya space ke enter kiya gaya hai. Agar record show na ho to official NTS portal par latest helpline se rabta karein.",
  },
  {
    q: "Passing marks kitne hote hain aur kya test pass hone par interview call lazmi aati hai?",
    a: "Qualifying marks aur shortlist ka tareeqa har project ke official advert mein diya hota hai. Official advert se confirm karein. Test pass hona interview ki guarantee nahi hota.",
  },
  {
    q: "Provisional Answer Key aur Final Result Card mein kya farq hai?",
    a: "Answer key aur final result ka waqt official NTS portal par check karein. Final result par Total Marks aur Obtained Marks darj hote hain.",
  },
  {
    q: "Agar marks mein koi ghalti ho to objection kaise jama karwayein?",
    a: "Objection ya re-checking ka tareeqa aur waqt official NTS portal se confirm karein.",
  },
];

export default async function NtsResultPage() {
  const page = await getListings({ source: "nts", sort: "newest", limit: 30 });
  const listings = page.items;
  const whatsappUrl =
    "https://api.whatsapp.com/send?text=" +
    encodeURIComponent(
      "Check verified NTS Results 2026 directly by CNIC via DeadlineBell: https://lastbell.pk/nts/result"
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
            name: "Commissions",
            item: "https://lastbell.pk/commissions",
          },
          { "@type": "ListItem", position: 3, name: "NTS", item: "https://lastbell.pk/nts" },
          {
            "@type": "ListItem",
            position: 4,
            name: "Results & Merit Lists 2026",
            item: "https://lastbell.pk/nts/result",
          },
        ],
      },
      {
        "@type": "HowTo",
        name: "NTS Result Check Karne Ka Tareeqa",
        step: RESULT_STEPS.map((s) => ({
          "@type": "HowToStep",
          position: Number(s.n),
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
    <div className="w-full flex flex-col pb-8 md:pb-16">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        type="application/ld+json"
      />

      {/* Top Verification Banner */}
      <section className="w-full bg-surface-container-low border-b border-outline-variant py-3 px-4 md:px-8">
        <div className="max-w-[1140px] mx-auto flex flex-wrap items-center justify-between gap-y-2 text-[14px] font-semibold text-on-surface-variant">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 flex-wrap">
            <Link href="/" className="hover:text-primary transition-colors">
              Home
            </Link>
            <span className="text-on-surface-variant">/</span>
            <Link href="/commissions" className="hover:text-primary transition-colors">
              Commissions
            </Link>
            <span className="text-on-surface-variant">/</span>
            <Link href="/nts" className="hover:text-primary transition-colors">
              NTS (National Testing Service)
            </Link>
            <span className="text-on-surface-variant">/</span>
            <span className="text-primary font-bold">Results &amp; Merit Lists 2026</span>
          </nav>

          <div className="inline-flex items-center gap-2 tabular-nums text-[14px] text-secondary bg-surface-container-lowest px-3 py-1 rounded-full">
            <span>Official portal: nts.org.pk. Result official website se confirm karein</span>
          </div>
        </div>
      </section>

      {/* Page Header & Key Metrics */}
      <header className="w-full bg-surface-container-lowest py-7 px-4 md:px-8 border-b border-outline-variant">
        <div className="max-w-[1140px] mx-auto flex flex-col gap-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-3xl">
              <h1 className="text-[24px] md:text-[30px] font-bold text-on-surface tracking-tight leading-tight">
                NTS Result 2026 – Check Online by CNIC &amp; Merit List
              </h1>
              <p className="text-[16px] text-on-surface-variant mt-2 leading-relaxed">
                Candidates apna official scorecard aur merit list official NTS portal se check kar
                sakte hain. Result official website se confirm karein.
              </p>
            </div>

            <div className="flex items-center gap-3 bg-surface-container-low p-4 rounded-lg shrink-0 self-start md:self-auto">
              <div className="w-11 h-11 rounded-lg bg-primary-container text-on-primary flex items-center justify-center">
                <BadgeCheck className="w-6 h-6" />
              </div>
              <div>
                <div className="text-[16px] font-bold text-on-surface">National Testing Service</div>
                <div className="text-[14px] font-semibold text-secondary">
                  Official Result &amp; Merit Lookup
                </div>
              </div>
            </div>
          </div>

          {/* Quick Metric Highlights Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-1">
            <div className="p-4 rounded-lg bg-surface-container-low flex items-center gap-3">
              <Database className="w-7 h-7 text-primary shrink-0" />
              <div>
                <div className="text-[16px] font-bold text-primary">{page.total} Projects</div>
                <div className="text-[14px] text-on-surface-variant">NTS Projects Live</div>
              </div>
            </div>
            <div className="p-4 rounded-lg bg-surface-container-low flex items-center gap-3">
              <CreditCard className="w-7 h-7 text-primary shrink-0" />
              <div>
                <div className="text-[16px] font-bold text-primary">13-Digit CNIC</div>
                <div className="text-[14px] text-on-surface-variant">Search Method (No Dash)</div>
              </div>
            </div>
            <div className="p-4 rounded-lg bg-surface-container-low flex items-center gap-3">
              <Clock className="w-7 h-7 text-primary shrink-0" />
              <div>
                <div className="text-[16px] font-bold text-primary">Scorecard</div>
                <div className="text-[14px] text-on-surface-variant">Official Portal Se Download Karein</div>
              </div>
            </div>
            <div className="p-4 rounded-lg bg-surface-container-low flex items-center gap-3">
              <BellRing className="w-7 h-7 text-tertiary-fixed-dim shrink-0" />
              <div>
                <div className="text-[16px] font-bold text-on-surface">Free Alert Lagayein</div>
                <div className="text-[14px] text-on-surface-variant">Jab merit list display ho</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Body 2-Column Desktop Grid */}
      <div className="max-w-[1140px] mx-auto w-full px-4 md:px-8 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6 min-w-0">
          <NtsResultFeed listings={listings} />

          {/* Hand-Bell Lifecycle Transition Alert Card */}
          <section className="bg-surface-container-lowest border border-surface-container rounded-lg p-5 md:p-6 flex flex-col md:flex-row items-start gap-4">
            <div className="w-12 h-12 rounded-lg bg-surface-container-low text-tertiary-fixed-dim flex items-center justify-center shrink-0">
              <BellRing className="w-6 h-6" />
            </div>
            <div className="flex-1 flex flex-col gap-2">
              <h2 className="text-[20px] font-bold text-on-surface">
                Test de diya? Agli stage (Merit list ya interview schedule) ka alert lagayein!
              </h2>
              <p className="text-[14px] text-on-surface-variant leading-relaxed">
                Free alert set karein. Jab merit list ya interview call letters jari hon to
                notification milega. Result official portal se confirm karein.
              </p>
              <div className="pt-1">
                <AlertTriggerButton label="Free Merit Alert Lagayein" variant="hero" />
              </div>
            </div>
          </section>

          {/* NTS Result Check Karne Ka Tareeqa (5 Step Visual Workflow) */}
          <section className="bg-surface-container-lowest p-5 md:p-6 rounded-lg border border-outline-variant flex flex-col gap-4">
            <div>
              <div className="text-[14px] font-bold text-secondary ">
                User Guidance &amp; SOP
              </div>
              <h2 className="text-[20px] font-bold text-on-surface mt-1">
                NTS Result Check Karne Ka Tareeqa (Official Portal Step-by-Step)
              </h2>
              <p className="text-[14px] text-on-surface-variant mt-1">
                Fake result forms se bachein. NTS result sirf nts.org.pk ke verified server se check
                kiya jata hai:
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              {RESULT_STEPS.map((s) => (
                <div key={s.n} className="p-4 rounded-lg bg-surface-container-low flex flex-col gap-2">
                  <span className="w-7 h-7 rounded-full bg-primary-container text-on-primary text-[14px] font-bold flex items-center justify-center">
                    {s.n}
                  </span>
                  <div className="text-[14px] font-bold text-primary mt-1">{s.title}</div>
                  <p className="text-[14px] text-on-surface-variant leading-relaxed">{s.body}</p>
                </div>
              ))}
            </div>
          </section>

          {/* FAQs Section */}
          <section className="bg-surface-container-lowest p-5 md:p-6 rounded-lg border border-outline-variant flex flex-col gap-4">
            <div>
              <div className="text-[14px] font-bold text-secondary ">
                Candidate Clarity &amp; Common Queries
              </div>
              <h2 className="text-[20px] font-bold text-on-surface mt-1">
                Frequently Asked Questions (NTS Result Queries)
              </h2>
            </div>
            <div className="flex flex-col gap-3">
              {FAQS.map((faq, idx) => (
                <details
                  key={faq.q}
                  open={idx === 0}
                  className="group p-4 rounded-lg bg-surface-container-low"
                >
                  <summary className="flex items-center justify-between text-[14px] font-semibold text-on-surface cursor-pointer list-none gap-2">
                    <span>{faq.q}</span>
                    <ChevronDown className="w-4 h-4 text-on-surface-variant shrink-0 group-open:rotate-180 transition-transform" />
                  </summary>
                  <p className="pt-3 text-[14px] text-on-surface-variant leading-relaxed">
                    {faq.a}
                  </p>
                </details>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column (4 cols Sticky Aside) */}
        <aside className="lg:col-span-4 flex flex-col gap-4 lg:sticky lg:top-20">
          {/* Official NTS Helpdesk */}
          <div className="bg-surface-container-lowest p-5 rounded-lg border border-outline-variant flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Headset className="w-5 h-5 text-primary" />
              <h2 className="text-[20px] font-bold text-on-surface">Official NTS Helpdesk</h2>
            </div>
            <p className="text-[14px] text-on-surface-variant">
              Portal login, CNIC correction ya scorecard ke liye official portal par latest helpline aur email dekhein.
            </p>
            <a
              href="https://www.nts.org.pk/new/results.php"
              rel="noopener noreferrer"
              target="_blank"
              className="text-primary hover:underline inline-flex items-center gap-1 text-[14px]"
            >
              <span>nts.org.pk/results</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <SidebarAlertBox orgLabel="NTS" cityLabel="Pakistan" />

          {/* WhatsApp Share */}
          <div className="bg-surface-container-lowest border border-surface-container p-5 rounded-lg flex flex-col gap-3">
            <div className="flex items-center gap-2 text-on-surface font-bold text-[16px]">
              <Share2 className="w-4 h-4" />
              <span>WhatsApp Share</span>
            </div>
            <p className="text-[14px] text-on-surface-variant">
              Doston aur study groups ke sath verified NTS results direct link share karein.
            </p>
            <a
              href={whatsappUrl}
              rel="noopener noreferrer"
              target="_blank"
              className="h-11 px-4 rounded-lg bg-primary text-on-primary text-[14px] font-semibold flex items-center justify-center gap-2 hover:bg-ink transition-colors"
            >
              <span>Share via WhatsApp</span>
            </a>
          </div>

          {/* Other Testing Bodies */}
          <div className="bg-surface-container-lowest p-5 rounded-lg border border-outline-variant flex flex-col gap-2">
            <h3 className="text-[16px] font-bold text-primary">Other Testing Bodies</h3>
            <div className="flex flex-col gap-1 text-[14px]">
              <Link
                href="/nts/roll-number-slip"
                className="p-2 rounded-lg hover:bg-surface-container-low flex items-center justify-between text-on-surface"
              >
                <span>NTS Roll Number Slip Hub 2026</span>
                <ChevronRight className="w-4 h-4 text-on-surface-variant" />
              </Link>
              <Link
                href="/ppsc/result"
                className="p-2 rounded-lg hover:bg-surface-container-low flex items-center justify-between text-on-surface"
              >
                <span>PPSC Written Test Results 2026</span>
                <ChevronRight className="w-4 h-4 text-on-surface-variant" />
              </Link>
              <Link
                href="/fpsc/result"
                className="p-2 rounded-lg hover:bg-surface-container-low flex items-center justify-between text-on-surface"
              >
                <span>FPSC CSS &amp; General Recruitment</span>
                <ChevronRight className="w-4 h-4 text-on-surface-variant" />
              </Link>
              <Link
                href="/spsc/result"
                className="p-2 rounded-lg hover:bg-surface-container-low flex items-center justify-between text-on-surface"
              >
                <span>SPSC Combined Competitive Exam</span>
                <ChevronRight className="w-4 h-4 text-on-surface-variant" />
              </Link>
            </div>
          </div>

        </aside>
      </div>

      {/* Disclaimer */}
      <p className="max-w-[1140px] w-full mx-auto px-4 md:px-8 text-[14px] text-on-surface-variant leading-relaxed">
        DeadlineBell ek independent website hai, kisi sarkari idare se taaluq nahi. Hamesha official advert se confirm karein.
      </p>

      {/* End-of-page alert CTA (in flow) */}
      <div className="md:hidden mx-4 mt-6 bg-surface border border-outline-variant rounded-lg px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-8 h-8 rounded-full bg-surface-container-low text-tertiary-fixed-dim flex items-center justify-center shrink-0">
            <BellRing className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[14px] font-bold text-on-surface truncate">NTS Merit List Alert</p>
            <p className="text-[14px] text-on-surface-variant truncate">Email alert, bilkul muft</p>
          </div>
        </div>
        <AlertTriggerButton label="Alert Lagayein" variant="bar" />
      </div>
    </div>
  );
}
