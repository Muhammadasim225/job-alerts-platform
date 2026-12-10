import type { Metadata } from "next";
import Link from "next/link";
import {
  AlarmClock,
  BadgeCheck,
  BellRing,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Crosshair,
  FileCheck2,
  Gavel,
  Link2,
  MailCheck,
  MapPin,
  Receipt,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://lastbell.pk";

export const metadata: Metadata = {
  title: "How DeadlineBell Works — 3-Step Alerts",
  description:
    "Learn DeadlineBell's 3-step alert process: deadline reminders, passwordless email OTP, and official portal links.",
  alternates: { canonical: `${SITE_URL}/how-it-works` },
  openGraph: {
    title: "How DeadlineBell Works — 3-Step Alerts",
    description: "Learn DeadlineBell's 3-step alert process: deadline reminders, passwordless email OTP, and official portal links.",
    url: `${SITE_URL}/how-it-works`,
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "How DeadlineBell Works — 3-Step Alerts",
    description: "Learn DeadlineBell's 3-step alert process: deadline reminders, passwordless email OTP, and official portal links.",
  },
};

const FAQS = [
  {
    q: "Kya DeadlineBell par account banana bilkul free hai?",
    a: "Ji haan, muft hai. Hum kisi candidate se koi subscription charge nahi karte aur na hi koi hidden tier rakha gaya hai.",
  },
  {
    q: "Mujhe irrelevant shehar ya education ki jobs ke alerts kyun nahi aayenge?",
    a: "Jab aap setup mein apna shehar aur taleem chunte hain to baqi tamam ghair-mutaliqa notices filter ho jaate hain.",
  },
  {
    q: "Agar main notification band karna chahun to kya tareeqa hai?",
    a: "Har email ke aakhir mein instant 1-Click Unsubscribe link mojood hota hai jise dabate hi aap ka email list se remove ho jata hai.",
  },
  {
    q: "Khabar fake ya fabricated to nahi hoti?",
    a: "DeadlineBell social media afwahon ya unverified screenshots ko publish nahi karta, har listing official gazette ya testing agency (PPSC, FPSC, NTS) link ke sath hoti hai.",
  },
];

export default function HowItWorksPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "How DeadlineBell Works", item: `${SITE_URL}/how-it-works` },
        ],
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
    <div className="w-full flex flex-col">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        type="application/ld+json"
      />

      {/* Section 1: Hero */}
      <section className="w-full max-w-[1140px] mx-auto px-4 md:px-8 pt-6 pb-12">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-[14px] font-semibold text-on-surface-variant"
          >
            <Link href="/" className="hover:text-primary transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-on-surface-variant" />
            <span className="text-primary">How DeadlineBell Works</span>
          </nav>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container-low text-primary text-[14px] font-semibold">
            <BadgeCheck className="w-4 h-4 text-primary" />
            <span>Transparent Alert Engine &amp; Candidate Lifecycle</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-8">
          <div className="lg:col-span-8 flex flex-col gap-3">
            <h1 className="text-[24px] md:text-[30px] leading-tight text-ink tracking-tight font-bold">
              DeadlineBell Kaise Kaam Karta Hai?
            </h1>
            <p className="text-[16px] md:text-[16px] text-on-surface-variant max-w-3xl leading-relaxed">
              Official gazette se le kar aap ke phone par aakhri ghanti bajne tak, samjhein DeadlineBell ka 3-step alert process. Har listing ke sath official source link.
            </p>
          </div>

          <div className="lg:col-span-4 flex justify-start lg:justify-end">
            <Link
              href="/alerts/new"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary text-on-primary rounded-lg hover:bg-ink transition-colors text-[14px] font-bold"
            >
              <BellRing className="w-4 h-4" />
              <span>Apna Custom Alert Set Karein</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Section 2: 3-Step Pipeline */}
      <section className="w-full bg-surface-container-low py-12">
        <div className="max-w-[1140px] mx-auto px-4 md:px-8">
          <div className="max-w-2xl mb-8">
            <span className="tabular-nums text-[14px] text-primary uppercase tracking-wider font-bold">
              01 / System Pipeline
            </span>
            <h2 className="text-[20px] text-ink font-bold mt-1">
              Kaam Karne Ka Asal Tareeqa
            </h2>
            <p className="text-[14px] text-on-surface-variant mt-1">
              Pehli click se le kar exam hall tak, DeadlineBell ghair-zaroori shor khatam karta hai.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="p-6 rounded-lg bg-surface-container-lowest border border-outline-variant flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="w-10 h-10 rounded-lg bg-surface-container text-primary tabular-nums font-bold flex items-center justify-center text-[16px]">
                    01
                  </span>
                  <SlidersHorizontal className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-[18px] font-bold text-on-surface">
                  Shehar, Taleem &amp; Commission Chunein
                </h3>
                <p className="text-[14px] text-on-surface-variant leading-relaxed">
                  Apna shehar, qualification aur pasandeeda commission select karein, hamara engine ghair-mutaliqa notices filter kar deta hai.
                </p>
              </div>
              <div className="p-3 rounded-lg bg-surface-container-low flex flex-wrap gap-2 text-[14px] font-semibold">
                <span className="px-2 py-1 rounded bg-surface-container-low text-on-surface">
                  Lahore / Punjab
                </span>
                <span className="px-2 py-1 rounded bg-surface-container-low text-on-surface">
                  BPS 16-17
                </span>
                <span className="px-2 py-1 rounded bg-secondary-container text-on-secondary-container">
                  PPSC / NTS
                </span>
              </div>
            </div>

            <div className="p-6 rounded-lg bg-surface-container-lowest border border-outline-variant flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="w-10 h-10 rounded-lg bg-surface-container text-primary tabular-nums font-bold flex items-center justify-center text-[16px]">
                    02
                  </span>
                  <MailCheck className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-[18px] font-bold text-on-surface">
                  Email Confirm Karein (No CNIC)
                </h3>
                <span className="text-[14px] text-secondary font-semibold block mt-1 mb-2">
                  No Sensitive Data
                </span>
                <p className="text-[14px] text-on-surface-variant leading-relaxed">
                  Koi password ya CNIC scan upload karne ki zaroorat nahi. 6-digit email OTP enter karein aur activate ho jayein.
                </p>
              </div>
            </div>

            <div className="p-6 rounded-lg bg-surface-container-lowest border border-outline-variant flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="w-10 h-10 rounded-lg bg-tertiary-fixed text-on-tertiary-fixed tabular-nums font-bold flex items-center justify-center text-[16px]">
                    03
                  </span>
                  <BellRing className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-[18px] font-bold text-on-surface">
                  Alert aur Deadline Reminder
                </h3>
                <span className="text-[14px] text-secondary font-semibold block mt-1 mb-2">
                  Complete Lifecycle Tracking
                </span>
                <p className="text-[14px] text-on-surface-variant leading-relaxed">
                  Nayi vacancy ki khabar inbox aur notification se milti hai, aur aakhri tareekh se pehle reminder milta hai.
                </p>
              </div>
              <div className="p-3 rounded-lg bg-error-container text-on-error-container flex items-center justify-between">
                <span className="text-[14px] font-semibold flex items-center gap-1">
                  <AlarmClock className="w-4 h-4" />Aakhri tareekh qareeb hai
                </span>
                <span className="tabular-nums text-[14px] font-bold uppercase">Reminder</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: 5-Item Candidate Bundle */}
      <section className="w-full max-w-[1140px] mx-auto px-4 md:px-8 py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="max-w-xl">
            <span className="tabular-nums text-[14px] text-primary uppercase tracking-wider font-bold">
              02 / Guarantees
            </span>
            <h2 className="text-[20px] text-ink font-bold mt-1">
              Har Candidate Ka 5-Nuqati DeadlineBell Bundle
            </h2>
          </div>
          <div className="p-3 rounded-lg bg-surface-container flex items-center gap-3 text-on-surface">
            <BadgeCheck className="w-6 h-6 text-primary" />
            <div>
              <span className="text-[14px] text-on-surface-variant block">Public Promise</span>
              <span className="text-[14px] font-bold">No Clickbait Promise</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              icon: CheckCircle2,
              title: "1. Nayi Job Ka Alert",
              desc: "Sirf aap ke shehar aur taleem ki jobs.",
              tag: "Precise Filter Match",
            },
            {
              icon: AlarmClock,
              title: "2. Aakhri Date Se Pehle Reminder",
              desc: "Challan jama karne ka kafi waqt, aakhri tareekh se pehle reminder.",
              tag: "Deadline Reminder",
            },
            {
              icon: Crosshair,
              title: "3. Sirf Eligible Posts",
              desc: "Age limit aur degree criteria ke mutabiq posts dikhayi jati hain.",
              tag: "Eligibility Filter",
            },
            {
              icon: FileCheck2,
              title: "4. Roll Slip, Test Date & Result",
              desc: "Advert se merit list tak har marhale ki barwaqt khabar ek jagah.",
              tag: "End-to-End Tracking",
            },
          ].map((b) => {
            const Icon = b.icon;
            return (
              <div
                key={b.title}
                className="p-5 rounded-lg bg-surface-container-lowest border border-outline-variant flex flex-col gap-3"
              >
                <div className="w-10 h-10 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-[16px] font-bold text-on-surface">{b.title}</h3>
                <p className="text-[14px] text-on-surface-variant leading-relaxed">{b.desc}</p>
                <span className="tabular-nums text-[14px] text-on-surface-variant mt-auto pt-1">{b.tag}</span>
              </div>
            );
          })}

          <div className="p-5 rounded-lg bg-surface-container-lowest border border-outline-variant flex flex-col justify-between md:col-span-2">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-full bg-primary-fixed text-on-primary-fixed flex items-center justify-center">
                <Link2 className="w-5 h-5" />
              </div>
              <h3 className="text-[16px] font-bold text-on-surface">
                5. Har Job Ka Official Advert aur Direct Apply Link
              </h3>
              <p className="text-[14px] text-on-surface-variant max-w-2xl leading-relaxed">
                Direct FPSC, PPSC, SPSC ya NTS ke official servers ka link faraham kiya jata hai.
              </p>
            </div>
            <div className="flex items-center gap-2 pt-4 text-primary text-[14px] font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>Never pay anyone except through official bank challan slip.</span>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: What an Alert Contains */}
      <section className="w-full bg-surface-container py-12">
        <div className="max-w-[1140px] mx-auto px-4 md:px-8">
          <div className="max-w-2xl mb-8">
            <span className="tabular-nums text-[14px] text-primary uppercase tracking-wider font-bold">
              03 / Alert Format
            </span>
            <h2 className="text-[20px] text-ink font-bold mt-1">
              Alert Mein Kya Hota Hai?
            </h2>
            <p className="text-[14px] text-on-surface-variant mt-1">
              Har alert email aur notification mein yeh maloomat hoti hai, aur kuch nahi.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                icon: FileCheck2,
                title: "Job ka title aur idara",
                desc: "Vacancy ka naam, department aur BPS scale jahan dastiyab ho.",
              },
              {
                icon: AlarmClock,
                title: "Aakhri tareekh",
                desc: "Apply karne ki aakhri tareekh aur baqi din.",
              },
              {
                icon: Link2,
                title: "Official advert aur apply link",
                desc: "Seedha official portal ka link, koi beech ka page nahi.",
              },
              {
                icon: MailCheck,
                title: "Unsubscribe link",
                desc: "Har email ke aakhir mein 1-click unsubscribe link.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-5 rounded-lg bg-surface-container-lowest border border-outline-variant flex items-start gap-3"
                >
                  <div className="w-10 h-10 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-[18px] font-bold text-on-surface">{item.title}</h3>
                    <p className="text-[14px] text-on-surface-variant leading-relaxed mt-1">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 5: 6 Phases Lifecycle */}
      <section className="w-full max-w-[1140px] mx-auto px-4 md:px-8 py-12">
        <div className="max-w-2xl mb-8">
          <span className="tabular-nums text-[14px] text-primary uppercase tracking-wider font-bold">
            04 / Complete Lifecycle
          </span>
          <h2 className="text-[20px] text-ink font-bold mt-1">
            Ek Vacancy Ka Mukammal Safarnama
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              phase: "Phase 01",
              title: "Gazette Announcement",
              desc: "Official press ya commission portal se khabar milte hi alert.",
              icon: Sparkles,
            },
            {
              phase: "Phase 02",
              title: "Apply & Challan Window",
              desc: "Challan ki maloomat aur official online portal apply guide.",
              icon: Receipt,
            },
            {
              phase: "Phase 03",
              title: "Deadline Reminder",
              desc: "Aakhri tareekh se pehle email aur push reminder.",
              icon: AlarmClock,
            },
            {
              phase: "Phase 04",
              title: "Roll Number Slip Release",
              desc: "PPSC, FPSC ya NTS slip ki khabar aur official link.",
              icon: BadgeCheck,
            },
            {
              phase: "Phase 05",
              title: "Test Date & Center Info",
              desc: "Schedule update, reporting time aur documents checklist.",
              icon: MapPin,
            },
            {
              phase: "Phase 06",
              title: "Merit List & Final Result",
              desc: "Written test result aur interview schedule official portal par.",
              icon: CheckCircle2,
            },
          ].map((p) => {
            const Icon = p.icon;
            return (
              <div
                key={p.phase}
                className="p-5 rounded-lg border border-outline-variant flex flex-col justify-between gap-3 bg-surface-container-lowest text-on-surface"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-1 rounded tabular-nums text-[14px] font-bold bg-surface-container text-primary">
                      {p.phase}
                    </span>
                  </div>
                  <h3 className="text-[18px] font-bold flex items-center gap-2">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{p.title}</span>
                  </h3>
                  <p className="text-[14px] opacity-85 leading-relaxed">{p.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 6: FAQs */}
      <section className="w-full bg-surface-container-low py-12">
        <div className="max-w-4xl mx-auto px-4 md:px-8">
          <div className="max-w-xl mb-8">
            <span className="tabular-nums text-[14px] text-primary uppercase tracking-wider font-bold">
              05 / Wazahat
            </span>
            <h2 className="text-[20px] text-ink font-bold mt-1">
              Aam Poochhe Jane Wale Sawalat
            </h2>
          </div>

          <div className="flex flex-col gap-3">
            {FAQS.map((f, idx) => (
              <details
                key={f.q}
                open={idx === 0}
                className="group rounded-lg bg-surface-container-lowest border border-outline-variant p-4 sm:p-5"
              >
                <summary className="flex items-center justify-between cursor-pointer list-none select-none text-[16px] font-bold text-on-surface">
                  <span className="pr-3">{f.q}</span>
                  <ChevronDown className="w-5 h-5 text-primary group-open:rotate-180 transition-transform shrink-0" />
                </summary>
                <p className="pt-3 text-[14px] text-on-surface-variant leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Section 7: CTA & Disclaimer */}
      <section className="w-full max-w-[1140px] mx-auto px-4 md:px-8 py-12 space-y-6">
        <div className="p-6 sm:p-8 rounded-lg bg-primary text-on-primary flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-[20px] font-bold">
              Apna Alert Shuru Karein
            </h2>
            <p className="text-[14px] text-primary-fixed">
              Apne shehar aur field ka intikhab karein. Nayi vacancy ki khabar aap ko milegi.
            </p>
          </div>
          <Link
            href="/alerts/new"
            className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-6 h-12 rounded-lg bg-surface text-primary text-[14px] font-bold hover:bg-surface-container-low transition-colors shrink-0"
          >
            <BellRing className="w-4 h-4" />
            <span>Alert Set Karein (Free)</span>
          </Link>
        </div>

        <div className="p-5 rounded-lg bg-surface-container-low/60 flex items-start gap-3">
          <Gavel className="w-5 h-5 text-primary shrink-0 mt-1" />
          <p className="text-[14px] text-on-surface-variant leading-relaxed">
            DeadlineBell ek independent website hai, kisi sarkari idare se taaluq nahi. Hamesha official advert se confirm karein.
          </p>
        </div>
      </section>
    </div>
  );
}
