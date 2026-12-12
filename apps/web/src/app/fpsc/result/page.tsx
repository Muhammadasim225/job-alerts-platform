import type { Metadata } from "next";
import { OG_IMAGE, OG_IMAGE_URL } from "@/lib/seo";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BellRing,
  Building2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FileText,
  Home,
  Share2,
  ShieldCheck,
  Users,
} from "lucide-react";
import { getListings } from "@/lib/api/client";
import { AlertTriggerButton } from "@/components/alerts/AlertTriggerButton";
import { CommissionResultFeed } from "@/components/commission/CommissionResultFeed";
import { SidebarAlertBox } from "@/components/listing/SidebarAlertBox";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://lastbell.pk";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "FPSC Results 2026 – Check by Roll No & CNIC",
  description:
    "FPSC written examination results, CSS qualifiers, DMC by CNIC and viva-voce schedules — official links on DeadlineBell.",
  alternates: { canonical: `${SITE_URL}/fpsc/result` },
  openGraph: {
    title: "FPSC Results 2026 – Check by Roll No & CNIC",
    description: "FPSC written examination results, CSS MPT & written qualifiers, Single DMC by CNIC and viva-voce schedules on DeadlineBell.",
    url: `${SITE_URL}/fpsc/result`,
    type: "website",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    images: [OG_IMAGE_URL],
    title: "FPSC Results 2026 – Check by Roll No & CNIC",
    description: "Official FPSC CSS & General Recruitment results, Single DMC lookup guide and free interview alerts.",
  },
};

const FPSC_STEPS = [
  {
    n: "1",
    title: "Open FPSC Official Results Portal",
    body: "FPSC ki official web portal fpsc.gov.pk/results visit karein.",
  },
  {
    n: "2",
    title: "Choose Stream: CSS ya General Recruitment (GR)",
    body: "Agar aap ne CSS ka imtihan diya hai to 'CSS Examination' par click karein, warna 'General Recruitment (Phase Testing)' select karein.",
  },
  {
    n: "3",
    title: "Enter 13-Digit CNIC without dashes",
    body: "Apna CNIC number baghair dashes ke darj karein (masalan: 61101XXXXXXX) aur drop-down se apna Case Number choose karein.",
  },
  {
    n: "4",
    title: "Detailed Marks Certificate (DMC) Token Access",
    body: "System aap ke marks aur status official portal par dikha dega. Har tafseel official FPSC portal se confirm karein.",
  },
  {
    n: "5",
    title: "Download & Print Official PDF",
    body: "Future scrutiny aur interview call letter ke sath attach karne ke liye verified PDF print mehfooz kar lein.",
  },
];

const FAQS = [
  {
    q: "FPSC DMC (Marks Sheet) kab release karta hai?",
    a: "DMC kab release hoti hai, ye official FPSC portal par check karein. Waqt har result ke sath mukhtalif ho sakta hai.",
  },
  {
    q: "Interview shortlist ka ratio kya hota hai?",
    a: "Interview shortlist ka ratio har post ke official advert mein diya hota hai. Official FPSC advert se confirm karein.",
  },
  {
    q: "CSS written qualify karne ke baad viva voce schedule kab aata hai?",
    a: "Viva-voce ka schedule official FPSC portal par jari hota hai. Official portal se confirm karein.",
  },
  {
    q: "Agar marks mein ghalti ka shak ho to paper recounting ka tareeqa kya hai?",
    a: "Paper rechecking ka tareeqa aur fee official FPSC advert aur portal se confirm karein.",
  },
];

export default async function FpscResultPage() {
  const page = await getListings({ source: "fpsc", sort: "newest", limit: 30 });
  const listings = page.items;
  const whatsappUrl =
    "https://api.whatsapp.com/send?text=" +
    encodeURIComponent(
      "Check FPSC CSS & General Recruitment Results 2026, Single DMC & Merit Lists: https://lastbell.pk/fpsc/result"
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
          { "@type": "ListItem", position: 3, name: "FPSC", item: "https://lastbell.pk/fpsc" },
          {
            "@type": "ListItem",
            position: 4,
            name: "Results 2026",
            item: "https://lastbell.pk/fpsc/result",
          },
        ],
      },
      {
        "@type": "HowTo",
        name: "Official FPSC Result & Single DMC Check Karne Ka Tareeqa",
        step: FPSC_STEPS.map((s) => ({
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
    <div className="w-full flex flex-col pb-8 md:pb-14">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        type="application/ld+json"
      />

      {/* Top Context Header */}
      <section className="w-full bg-surface-container-low py-7 border-b border-surface-container">
        <div className="max-w-[1140px] mx-auto px-4 md:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-[14px] font-semibold text-on-surface-variant mb-4 overflow-x-auto whitespace-nowrap py-1"
          >
            <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <span className="text-on-surface-variant">/</span>
            <Link href="/commissions" className="hover:text-primary transition-colors">
              Commissions
            </Link>
            <span className="text-on-surface-variant">/</span>
            <Link href="/fpsc" className="hover:text-primary transition-colors">
              FPSC (Federal)
            </Link>
            <span className="text-on-surface-variant">/</span>
            <span className="text-primary font-bold">Results 2026</span>
          </nav>

          <div className="flex flex-wrap items-center gap-2 mb-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container-lowest tabular-nums text-[14px] text-primary">
              <span>Official portal: fpsc.gov.pk. Result official website se confirm karein</span>
            </div>
          </div>

          <div className="max-w-4xl">
            <h1 className="text-[24px] md:text-[30px] font-bold text-on-surface tracking-tight leading-tight">
              FPSC CSS &amp; General Recruitment Results 2026 – Check Online by Roll No, CNIC &amp;
              Merit List
            </h1>
            <p className="text-[16px] text-on-surface-variant mt-2 leading-relaxed">
              Official Federal Public Service Commission written examination results, CSS MPT &amp;
              written qualifiers, General Recruitment phase shortlists, Detailed Marks Certificates
              (DMC), aur viva-voce recommendations. Result official FPSC portal se confirm karein.
            </p>
          </div>

          {/* 4 Instant Statistic Badges */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-6">
            <div className="bg-surface-container-lowest p-4 rounded-lg flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center shrink-0 text-primary">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[16px] text-primary font-bold">{page.total} Gazettes</div>
                <div className="text-[14px] text-on-surface-variant truncate">Federal Gazettes</div>
              </div>
            </div>

            <div className="bg-surface-container-lowest p-4 rounded-lg flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center shrink-0 text-primary">
                <BadgeCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[16px] text-primary font-bold">CSS 2026</div>
                <div className="text-[14px] text-on-surface-variant truncate">
                  Written &amp; MPT Gazettes
                </div>
              </div>
            </div>

            <div className="bg-surface-container-lowest p-4 rounded-lg flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center shrink-0 text-primary">
                <Users className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[16px] text-primary font-bold">General Rect</div>
                <div className="text-[14px] text-on-surface-variant truncate">
                  Phase-I to IV Shortlists
                </div>
              </div>
            </div>

            <div className="bg-surface-container-lowest p-4 rounded-lg flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center shrink-0 text-tertiary-fixed-dim">
                <BellRing className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[16px] text-on-surface font-bold">Free Alerts</div>
                <div className="text-[14px] text-on-surface-variant truncate">
                  Interview Call-up &amp; DMC
                </div>
              </div>
            </div>
          </div>

          {/* Commission Lifecycle Tabs */}
          <div className="mt-6 pt-2 overflow-x-auto flex items-center gap-2 no-scrollbar text-[14px] font-semibold">
            <Link
              href="/fpsc"
              className="px-4 py-2 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low rounded-lg transition-colors whitespace-nowrap"
            >
              Open Jobs ({page.total})
            </Link>
            <Link
              href="/fpsc"
              className="px-4 py-2 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low rounded-lg transition-colors whitespace-nowrap"
            >
              Admission Certificates / Roll Slip
            </Link>
            <span className="px-4 py-2 bg-primary text-on-primary rounded-lg whitespace-nowrap inline-flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              <span>Written Results ({page.total})</span>
            </span>
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="max-w-[1140px] w-full mx-auto px-4 md:px-8 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Stream (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6 min-w-0">
          <CommissionResultFeed
            listings={listings}
            commissionShort="FPSC"
            portalUrl="https://www.fpsc.gov.pk"
            portalCtaLabel="Check Result / DMC on FPSC"
            searchPlaceholder="Search by Case No (e.g. F.4-120), Post, Ministry, or CSS..."
          />

          {/* Retention Alert Trigger Hook */}
          <section className="bg-surface-container-lowest border border-surface-container rounded-lg p-5 md:p-6 flex items-start gap-4">
            <div className="w-11 h-11 rounded-lg bg-surface-container-low text-tertiary-fixed-dim flex items-center justify-center shrink-0">
              <BellRing className="w-6 h-6" />
            </div>
            <div className="flex-1 flex flex-col gap-2">
              <h2 className="text-[20px] text-on-surface font-bold">
                FPSC Test ya CSS diya hai? Interview callup ya DMC aate hi foran alert paayein!
              </h2>
              <p className="text-[14px] text-on-surface-variant">
                Free alert set karein. Tareekh aur merit gazette aate hi notification milega.
                Result official portal se confirm karein.
              </p>
              <div className="pt-1">
                <AlertTriggerButton label="Free FPSC Alert Lagayein" variant="hero" />
              </div>
            </div>
          </section>

          {/* 5-Step Procedure */}
          <section className="bg-surface-container-lowest rounded-lg p-5 md:p-6 border border-surface-container flex flex-col gap-4">
            <div>
              <span className="text-[14px] text-primary uppercase font-bold tracking-wider">
                Aasan Rehnumai
              </span>
              <h2 className="text-[20px] text-on-surface font-bold mt-1">
                Official FPSC Result &amp; Single DMC Check Karne Ka Tareeqa
              </h2>
            </div>
            <div className="flex flex-col gap-4">
              {FPSC_STEPS.map((s) => (
                <div key={s.n} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary text-on-primary tabular-nums font-bold flex items-center justify-center shrink-0 text-[14px]">
                    {s.n}
                  </div>
                  <div>
                    <h3 className="text-[16px] font-bold text-on-surface">{s.title}</h3>
                    <p className="text-[14px] text-on-surface-variant mt-1 leading-relaxed">
                      {s.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Candidate FAQs Accordion */}
          <section className="bg-surface-container-lowest rounded-lg p-5 md:p-6 border border-surface-container flex flex-col gap-4">
            <h2 className="text-[20px] text-on-surface font-bold">
              Candidate FAQs (FPSC Specific Queries)
            </h2>
            <div className="flex flex-col gap-3">
              {FAQS.map((faq, idx) => (
                <details
                  key={faq.q}
                  open={idx === 0}
                  className="group bg-surface-container-low rounded-lg p-4 cursor-pointer"
                >
                  <summary className="flex items-center justify-between text-[14px] text-on-surface font-semibold list-none gap-2">
                    <span>{faq.q}</span>
                    <ChevronDown className="w-4 h-4 text-on-surface-variant shrink-0 group-open:rotate-180 transition-transform" />
                  </summary>
                  <p className="mt-3 text-[14px] text-on-surface-variant leading-relaxed">
                    {faq.a}
                  </p>
                </details>
              ))}
            </div>
          </section>
        </div>

        {/* Right Sticky Sidebar (4 cols) */}
        <aside className="lg:col-span-4 flex flex-col gap-4 lg:sticky lg:top-20">
          {/* Official FPSC Helpdesk */}
          <div className="bg-surface-container-lowest rounded-lg p-5 border border-surface-container flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-primary" />
              <h3 className="text-[18px] text-on-surface font-bold">Official FPSC Helpdesk</h3>
            </div>
            <p className="text-[14px] text-on-surface-variant">
              Technical issue ya roll slip correction ke liye official portal par latest helpline aur facilitation centre ki maloomat dekhein.
            </p>
            <a
              href="https://www.fpsc.gov.pk"
              rel="noopener noreferrer"
              target="_blank"
              className="text-primary hover:underline tabular-nums text-[14px] inline-flex items-center gap-1"
            >
              https://fpsc.gov.pk
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

          <SidebarAlertBox orgLabel="FPSC" cityLabel="Islamabad" />

          {/* Study Circle Sharing */}
          <div className="bg-surface-container-lowest border border-surface-container rounded-lg p-5 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-on-surface font-bold text-[16px]">
              <Share2 className="w-4 h-4" />
              <span>Study Circle Sharing</span>
            </div>
            <p className="text-[14px] text-on-surface-variant">
              Doston aur aspirant groups ke sath verified FPSC results aur merit gazette direct
              share karein.
            </p>
            <a
              href={whatsappUrl}
              rel="noopener noreferrer"
              target="_blank"
              className="w-full h-11 bg-primary hover:bg-ink text-on-primary text-[14px] font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors"
            >
              <span>Share on WhatsApp</span>
            </a>
          </div>


          <div className="bg-surface-container-lowest rounded-lg p-5 border border-surface-container flex flex-col gap-2">
            <h3 className="text-[14px] text-primary font-bold ">
              Other Provincial Commission Results
            </h3>
            <div className="flex flex-col gap-1 text-[14px]">
              <Link
                href="/ppsc/result"
                className="flex items-center justify-between text-on-surface-variant hover:text-primary py-2 transition-colors"
              >
                <span>PPSC (Punjab) Written Results 2026</span>
                <ArrowRight className="w-4 h-4 text-on-surface-variant" />
              </Link>
              <Link
                href="/nts/result"
                className="flex items-center justify-between text-on-surface-variant hover:text-primary py-2 transition-colors"
              >
                <span>NTS Results 2026 (Check by CNIC)</span>
                <ArrowRight className="w-4 h-4 text-on-surface-variant" />
              </Link>
              <Link
                href="/spsc/result"
                className="flex items-center justify-between text-on-surface-variant hover:text-primary py-2 transition-colors"
              >
                <span>SPSC Combined Competitive Exam (CCE)</span>
                <ArrowRight className="w-4 h-4 text-on-surface-variant" />
              </Link>
              <Link
                href="/kppsc/result"
                className="flex items-center justify-between text-on-surface-variant hover:text-primary py-2 transition-colors"
              >
                <span>KPPSC Provincial Merit Gazettes</span>
                <ChevronRight className="w-4 h-4 text-on-surface-variant" />
              </Link>
            </div>
          </div>

          {/* Civic Neutrality */}
          <div className="bg-surface-container-low rounded-lg p-4 text-on-surface-variant text-[14px] flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-1" />
            <span>
              DeadlineBell ek independent website hai, kisi sarkari idare se taaluq nahi. Hamesha official advert se confirm karein.
            </span>
          </div>
        </aside>
      </div>

      {/* Disclaimer */}
      <p className="max-w-[1140px] w-full mx-auto px-4 md:px-8 text-[14px] text-on-surface-variant leading-relaxed">
        DeadlineBell ek independent website hai, kisi sarkari idare se taaluq nahi. Hamesha official advert se confirm karein.
      </p>

      {/* Mobile Sticky Bottom Alert Bar */}
      <div className="md:hidden mx-4 mt-6 px-4 py-3 bg-surface border border-outline-variant rounded-lg flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <BellRing className="w-5 h-5 text-tertiary-fixed-dim shrink-0" />
          <div className="min-w-0">
            <p className="text-[14px] font-semibold text-on-surface leading-tight truncate">FPSC &amp; CSS Alert</p>
            <p className="text-[14px] text-on-surface-variant truncate">Email alert, bilkul muft</p>
          </div>
        </div>
        <AlertTriggerButton label="Alert Lagayein" variant="bar" />
      </div>
    </div>
  );
}
