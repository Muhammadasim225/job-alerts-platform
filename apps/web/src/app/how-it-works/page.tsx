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
  ExternalLink,
  FileCheck2,
  Gavel,
  KeyRound,
  Link2,
  MailCheck,
  MapPin,
  Receipt,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Zap,
} from "lucide-react";

export const metadata: Metadata = {
  title: "How LastBell Works — Transparent Alert Engine",
  description:
    "Samjhein LastBell ka 3-marhala war automated & verified alert engine: 48-ghante deadline reminder, passwordless email OTP, aur official portal links.",
  alternates: { canonical: "/how-it-works" },
};

const FAQS = [
  {
    q: "Kya LastBell par account banana bilkul free hai?",
    a: "Ji haan, 100% free hai aur hamesha rahega. Hum kisi candidate se na koi subscription charge karte hain na hi koi hidden tier rakha gaya hai.",
  },
  {
    q: "Mujhe irrelevant shehar ya education ki jobs ke alerts kyun nahi aayenge?",
    a: "Hum Tag-Matching Algorithm use karte hain. Jab aap setup mein apna shehar aur taleem chunte hain to baqi tamam ghair-mutaliqa notices automatically filter ho jaate hain.",
  },
  {
    q: "Agar main notification band karna chahun to kya tareeqa hai?",
    a: "Har email ke aakhir mein instant 1-Click Unsubscribe link mojood hota hai jise dabate hi aap ka email list se remove ho jata hai.",
  },
  {
    q: "Khabar fake ya fabricated to nahi hoti?",
    a: "Zero fake policy. LastBell social media afwahon ya unverified screenshots ko publish nahi karta — har listing official gazette ya testing agency (PPSC, FPSC, NTS) link ke sath hoti hai.",
  },
];

export default function HowItWorksPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "/" },
          { "@type": "ListItem", position: 2, name: "How LastBell Works", item: "/how-it-works" },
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

      {/* Section 1: Hero & Realtime Pulse */}
      <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-[12px] font-semibold text-on-surface-variant"
          >
            <Link href="/" className="hover:text-primary transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-outline" />
            <span className="text-primary">How LastBell Works</span>
          </nav>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-high text-primary text-[12px] font-semibold shadow-sm">
            <BadgeCheck className="w-4 h-4 text-primary" />
            <span>Transparent Alert Engine &amp; Candidate Lifecycle</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-8">
          <div className="lg:col-span-8 flex flex-col gap-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary-container/40 text-on-secondary-container w-fit">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span className="font-mono text-[11px] font-bold">
                ENGINE PULSE: OFFICIAL PORTALS MONITORED DAILY
              </span>
            </div>
            <h1 className="text-[28px] md:text-[34px] leading-tight text-primary tracking-tight font-bold">
              LastBell Kaise Kaam Karta Hai?
            </h1>
            <p className="text-[15px] md:text-[16px] text-on-surface-variant max-w-3xl leading-relaxed">
              Official gazette scrape se le kar aap ke phone par aakhri ghanti bajne tak — samjhein LastBell ka 3-marhala war automated &amp; verified alert engine. Zero spam, zero fake ads, 100% official links.
            </p>
          </div>

          <div className="lg:col-span-4 flex justify-start lg:justify-end">
            <Link
              href="/alerts/new"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary-container text-on-primary rounded-lg shadow-md hover:bg-primary transition-colors text-[14px] font-bold"
            >
              <BellRing className="w-4 h-4" />
              <span>Apna Custom Alert Set Karein</span>
            </Link>
          </div>
        </div>

        {/* 4 Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/20 shadow-sm flex flex-col gap-1">
            <div className="flex items-center justify-between text-tertiary">
              <span className="font-mono text-[24px] md:text-[28px] font-bold">3 Min</span>
              <Zap className="w-5 h-5" />
            </div>
            <span className="text-[13px] font-bold text-on-surface">Speed to Alert</span>
            <p className="text-[12px] text-on-surface-variant">
              Gazette publish hone se alert dispatch tak tez tareen sync.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/20 shadow-sm flex flex-col gap-1">
            <div className="flex items-center justify-between text-error">
              <span className="font-mono text-[24px] md:text-[28px] font-bold">48 Hrs</span>
              <AlarmClock className="w-5 h-5" />
            </div>
            <span className="text-[13px] font-bold text-on-surface">Aakhri Ghanti Reminder</span>
            <p className="text-[12px] text-on-surface-variant">
              Challan jama karne aur last date se pehle barwaqt yaad-dihani.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/20 shadow-sm flex flex-col gap-1">
            <div className="flex items-center justify-between text-secondary">
              <span className="font-mono text-[24px] md:text-[28px] font-bold">0</span>
              <KeyRound className="w-5 h-5" />
            </div>
            <span className="text-[13px] font-bold text-on-surface">Passwordless Security</span>
            <p className="text-[12px] text-on-surface-variant">
              Instant 6-digit email OTP. Koi CNIC ya password nahi.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/20 shadow-sm flex flex-col gap-1">
            <div className="flex items-center justify-between text-primary">
              <span className="font-mono text-[24px] md:text-[28px] font-bold">100%</span>
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span className="text-[13px] font-bold text-on-surface">Direct Portal Links</span>
            <p className="text-[12px] text-on-surface-variant">
              Har listing direct official PPSC, FPSC ya NTS URL se munsalik.
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: 3-Step Pipeline */}
      <section className="w-full bg-surface-container-low py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-8">
            <span className="font-mono text-[12px] text-tertiary uppercase tracking-wider font-bold">
              01 / System Pipeline
            </span>
            <h2 className="text-[24px] md:text-[28px] text-primary font-bold mt-1">
              Kaam Karne Ka Asal Tareeqa
            </h2>
            <p className="text-[14px] text-on-surface-variant mt-1">
              Pehli click se le kar exam hall tak, LastBell ghair-zaroori shor khatam karta hai.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="p-6 rounded-xl bg-surface-container-lowest border border-outline-variant/20 shadow-sm flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="w-10 h-10 rounded-lg bg-surface-container text-primary font-mono font-bold flex items-center justify-center text-[16px]">
                    01
                  </span>
                  <SlidersHorizontal className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-[18px] font-bold text-on-surface">
                  Shehar, Taleem &amp; Commission Chunein
                </h3>
                <span className="text-[12px] text-secondary font-semibold block mt-1 mb-2">
                  Sirf 30 Seconds Ka Setup
                </span>
                <p className="text-[13px] text-on-surface-variant leading-relaxed">
                  Apna shehar, qualification aur pasandeeda commission select karein — hamara engine hazaron bay-tukkay notices filter kar deta hai.
                </p>
              </div>
              <div className="p-3 rounded-lg bg-surface-container-low flex flex-wrap gap-1.5 text-[11px] font-semibold">
                <span className="px-2 py-1 rounded bg-surface-container-highest text-on-surface">
                  Lahore / Punjab
                </span>
                <span className="px-2 py-1 rounded bg-surface-container-highest text-on-surface">
                  BPS 16-17
                </span>
                <span className="px-2 py-1 rounded bg-secondary-container text-on-secondary-container">
                  PPSC / NTS
                </span>
              </div>
            </div>

            <div className="p-6 rounded-xl bg-surface-container-lowest border border-outline-variant/20 shadow-sm flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="w-10 h-10 rounded-lg bg-surface-container text-primary font-mono font-bold flex items-center justify-center text-[16px]">
                    02
                  </span>
                  <MailCheck className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-[18px] font-bold text-on-surface">
                  Email Confirm Karein (No CNIC)
                </h3>
                <span className="text-[12px] text-secondary font-semibold block mt-1 mb-2">
                  Zero Sensitive Data Exposure
                </span>
                <p className="text-[13px] text-on-surface-variant leading-relaxed">
                  Koi password ya CNIC scan upload karne ki zaroorat nahi. Instant 6-digit email OTP enter karein aur activate ho jayein.
                </p>
              </div>
              <div className="p-3 rounded-lg bg-surface-container-low flex items-center justify-between">
                <span className="text-[12px] font-semibold text-on-surface-variant">
                  6-Digit Passkey
                </span>
                <div className="flex gap-1">
                  {["4", "8", "2", "9", "1", "0"].map((d, i) => (
                    <span
                      key={i}
                      className="w-6 h-7 rounded bg-surface-container-highest text-primary font-mono font-bold flex items-center justify-center text-[12px]"
                    >
                      {d}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-6 rounded-xl bg-surface-container-lowest border border-outline-variant/20 shadow-sm flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="w-10 h-10 rounded-lg bg-tertiary-fixed text-on-tertiary-fixed font-mono font-bold flex items-center justify-center text-[16px]">
                    03
                  </span>
                  <BellRing className="w-6 h-6 text-tertiary" />
                </div>
                <h3 className="text-[18px] font-bold text-on-surface">
                  Subah 9:00 AM Alert &amp; 48h Ghanti
                </h3>
                <span className="text-[12px] text-tertiary font-semibold block mt-1 mb-2">
                  Complete Lifecycle Tracking
                </span>
                <p className="text-[13px] text-on-surface-variant leading-relaxed">
                  Har nayi vacancy subah 9:00 baje inbox mein aati hai, aur aakhri tareekh se 2 din pehle urgent warning reminder milta hai.
                </p>
              </div>
              <div className="p-3 rounded-lg bg-error-container text-on-error-container flex items-center justify-between">
                <span className="text-[12px] font-semibold flex items-center gap-1">
                  <AlarmClock className="w-4 h-4" />2 Din Baqi (Bank Challan)
                </span>
                <span className="font-mono text-[11px] font-bold uppercase">Active Bell</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: 5-Item Candidate Bundle */}
      <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="max-w-xl">
            <span className="font-mono text-[12px] text-tertiary uppercase tracking-wider font-bold">
              02 / Guarantees
            </span>
            <h2 className="text-[24px] md:text-[28px] text-primary font-bold mt-1">
              Har Candidate Ka 5-Nuqati LastBell Bundle
            </h2>
          </div>
          <div className="p-3 rounded-xl bg-surface-container flex items-center gap-2.5 text-on-surface">
            <BadgeCheck className="w-6 h-6 text-primary" />
            <div>
              <span className="text-[11px] text-outline block">Public Promise</span>
              <span className="text-[13px] font-bold">Zero Clickbait Guarantee</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              icon: CheckCircle2,
              title: "1. Nayi Job Ka Alert (Zero Junk)",
              desc: "Sirf aap ke shehar aur taleem ki jobs. Ghair-mutaliqa ads inbox mein nahi aate.",
              tag: "Precise Filter Match",
            },
            {
              icon: AlarmClock,
              title: "2. Aakhri Date Se 2 Din Pehle Reminder",
              desc: "NBP ya State Bank challan jama karne ka kafi waqt — theek 48 ghante pehle bell.",
              tag: "48h Countdown Bell",
            },
            {
              icon: Crosshair,
              title: "3. Sirf Eligible Posts",
              desc: "Age limit (with 5-year general relaxation) aur degree criteria ka automatic check.",
              tag: "Auto Eligibility Engine",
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
                className="p-5 rounded-xl bg-surface-container-lowest border border-outline-variant/20 shadow-sm flex flex-col gap-2.5"
              >
                <div className="w-10 h-10 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-[16px] font-bold text-on-surface">{b.title}</h3>
                <p className="text-[13px] text-on-surface-variant leading-relaxed">{b.desc}</p>
                <span className="font-mono text-[11px] text-outline mt-auto pt-1">{b.tag}</span>
              </div>
            );
          })}

          <div className="p-5 rounded-xl bg-surface-container-lowest border border-outline-variant/20 shadow-sm flex flex-col justify-between md:col-span-2">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-full bg-primary-fixed text-on-primary-fixed flex items-center justify-center">
                <Link2 className="w-5 h-5" />
              </div>
              <h3 className="text-[16px] font-bold text-on-surface">
                5. Har Job Ka Official Advert aur Direct Apply Link
              </h3>
              <p className="text-[13px] text-on-surface-variant max-w-2xl leading-relaxed">
                Zero third-party redirect loop. Direct FPSC, PPSC, SPSC ya NTS ke verified servers ka link faraham kiya jata hai.
              </p>
            </div>
            <div className="flex items-center gap-2 pt-4 text-primary text-[13px] font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>Never pay anyone except through official bank challan slip.</span>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Sample Email & Mobile Push Preview */}
      <section className="w-full bg-surface-container py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-8">
            <span className="font-mono text-[12px] text-tertiary uppercase tracking-wider font-bold">
              03 / Live Preview
            </span>
            <h2 className="text-[24px] md:text-[28px] text-primary font-bold mt-1">
              Aap Ko Alert Kaisa Nazar Aayega?
            </h2>
            <p className="text-[14px] text-on-surface-variant mt-1">
              Asali email digest aur mobile lock-screen notification ka namoona.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Email Preview */}
            <div className="lg:col-span-8 bg-surface-container-lowest rounded-xl shadow-lg overflow-hidden border border-outline-variant/20">
              <div className="bg-surface-container-high px-4 py-2.5 flex items-center justify-between text-[11px] font-mono text-outline">
                <span>Inbox › LastBell Daily Digest</span>
                <span>9:02 AM PKT</span>
              </div>
              <div className="p-4 sm:p-5 border-b border-surface-container flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-[16px] font-bold text-on-surface">
                    Karachi: Nayi sarkari jobs aur closing-soon reminders [LastBell]
                  </h3>
                  <p className="text-[12px] text-on-surface-variant mt-0.5">
                    From: <strong className="text-primary">LastBell Alerts</strong> &lt;alerts@lastbell.pk&gt;
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-primary-fixed text-on-primary-fixed font-mono text-[11px] font-bold shrink-0">
                  Verified Digest
                </span>
              </div>
              <div className="p-4 sm:p-5 bg-surface space-y-4">
                <div className="p-3.5 rounded-lg bg-error-container text-on-error-container flex items-start gap-2.5">
                  <AlarmClock className="w-5 h-5 text-error shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[13px] font-bold block">
                      REMINDER: Kal challan jama karne ki aakhri tareekh hai!
                    </span>
                    <p className="text-[12px] mt-0.5">
                      Bank branch ya 1Link/JazzCash ke zariye deadline se pehle fee verify karein.
                    </p>
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-surface-container-lowest shadow-sm flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] text-outline">Official Circular • Direct Portal</span>
                    <h4 className="text-[15px] font-bold text-primary">
                      Verified Vacancy Digest Item
                    </h4>
                    <span className="text-[12px] text-on-surface-variant">
                      BPS Scale · Quota · Official Apply Link
                    </span>
                  </div>
                  <Link
                    href="/jobs"
                    className="px-3 py-1.5 rounded-lg bg-primary-container text-on-primary text-[12px] font-semibold inline-flex items-center gap-1 shrink-0"
                  >
                    <span>Browse</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Lockscreen Push Preview */}
            <div className="lg:col-span-4 flex flex-col gap-4">
              <div className="p-4 rounded-xl bg-surface-container-lowest shadow-sm space-y-1">
                <span className="text-[14px] font-bold text-on-surface flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-primary" />
                  Mobile Push Real-Time View
                </span>
                <p className="text-[12px] text-on-surface-variant">
                  Phone ki screen par deadline se 48 ghante pehle aisi notification bajti hai:
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-inverse-surface text-inverse-on-surface shadow-xl space-y-3">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold tracking-wide text-white flex items-center gap-1.5">
                    <BellRing className="w-3.5 h-3.5 text-amber-300" />
                    LASTBELL PK
                  </span>
                  <span className="font-mono text-inverse-on-surface/60">2m ago</span>
                </div>
                <div>
                  <span className="text-[15px] font-bold text-white block">
                    48 Ghante Baqi Hain — Deadline Reminder
                  </span>
                  <p className="text-[12px] text-inverse-on-surface/85 mt-1">
                    Aap ki saved job ki aakhri tareekh qareeb hai. Challan aur form aaj hi submit karein.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: 6 Phases Lifecycle */}
      <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-2xl mb-8">
          <span className="font-mono text-[12px] text-tertiary uppercase tracking-wider font-bold">
            04 / Complete Lifecycle
          </span>
          <h2 className="text-[24px] md:text-[28px] text-primary font-bold mt-1">
            Ek Vacancy Ka Mukammal Safarnama
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              phase: "Phase 01",
              day: "Day 01",
              title: "Gazette Announcement",
              desc: "Official press ya commission portal se automated scrape aur subah instant alert.",
              icon: Sparkles,
              urgent: false,
            },
            {
              phase: "Phase 02",
              day: "Day 02–14",
              title: "Apply & Challan Window",
              desc: "Downloadable challan format aur verified online portal apply guide.",
              icon: Receipt,
              urgent: false,
            },
            {
              phase: "Phase 03",
              day: "T-Minus 48 Hrs",
              title: "48-Hour Deadline Reminder",
              desc: "Aakhri ghanti bajti hai! Bank close hone se pehle push aur email reminder.",
              icon: AlarmClock,
              urgent: true,
            },
            {
              phase: "Phase 04",
              day: "Day 30–45",
              title: "Roll Number Slip Release",
              desc: "PPSC, FPSC ya NTS slip upload karte hi direct download link.",
              icon: BadgeCheck,
              urgent: false,
            },
            {
              phase: "Phase 05",
              day: "Day 50–60",
              title: "Test Date & Center Info",
              desc: "Schedule update, reporting time aur documents checklist.",
              icon: MapPin,
              urgent: false,
            },
            {
              phase: "Phase 06",
              day: "Selection Phase",
              title: "Merit List & Final Result",
              desc: "Written test result aur interview schedule PDF official portal par.",
              icon: CheckCircle2,
              urgent: false,
            },
          ].map((p) => {
            const Icon = p.icon;
            return (
              <div
                key={p.phase}
                className={`p-5 rounded-xl border border-outline-variant/20 shadow-sm flex flex-col justify-between gap-3 ${
                  p.urgent
                    ? "bg-error-container text-on-error-container"
                    : "bg-surface-container-lowest text-on-surface"
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span
                      className={`px-2 py-0.5 rounded font-mono text-[11px] font-bold ${
                        p.urgent
                          ? "bg-error text-on-error"
                          : "bg-surface-container text-primary"
                      }`}
                    >
                      {p.phase}
                    </span>
                    <span className="font-mono text-[11px] opacity-80">{p.day}</span>
                  </div>
                  <h3 className="text-[16px] font-bold flex items-center gap-1.5">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{p.title}</span>
                  </h3>
                  <p className="text-[13px] opacity-85 leading-relaxed">{p.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 6: FAQs */}
      <section className="w-full bg-surface-container-low py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-8">
            <span className="font-mono text-[12px] text-tertiary uppercase tracking-wider font-bold">
              05 / Wazahat
            </span>
            <h2 className="text-[24px] md:text-[28px] text-primary font-bold mt-1">
              Aam Poochhe Jane Wale Sawalat
            </h2>
          </div>

          <div className="flex flex-col gap-2.5">
            {FAQS.map((f, idx) => (
              <details
                key={f.q}
                open={idx === 0}
                className="group rounded-xl bg-surface-container-lowest border border-outline-variant/20 shadow-sm p-4 sm:p-5"
              >
                <summary className="flex items-center justify-between cursor-pointer list-none select-none text-[15px] font-bold text-on-surface">
                  <span className="pr-3">{f.q}</span>
                  <ChevronDown className="w-5 h-5 text-primary group-open:rotate-180 transition-transform shrink-0" />
                </summary>
                <p className="pt-3 text-[13px] text-on-surface-variant leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Section 7: CTA & Disclaimer */}
      <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <div className="p-6 sm:p-8 rounded-2xl bg-primary text-on-primary shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 font-mono text-[11px] font-bold">
              <Zap className="w-3.5 h-3.5" />
              Takes Under 60 Seconds
            </span>
            <h2 className="text-[24px] md:text-[28px] font-bold">
              Apna Alert 60 Seconds Mein Shuru Karein
            </h2>
            <p className="text-[14px] text-primary-fixed">
              Apne shehar aur field ka intikhab karein. Agli baar jab koi gazette publish hoga to pehla alert aap ke inbox mein hoga.
            </p>
          </div>
          <Link
            href="/alerts/new"
            className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-6 h-12 rounded-xl bg-tertiary-fixed text-on-tertiary-fixed text-[14px] font-bold shadow-md hover:bg-tertiary-fixed-dim transition-colors shrink-0"
          >
            <BellRing className="w-4 h-4" />
            <span>Alert Set Karein (Free)</span>
          </Link>
        </div>

        <div className="p-5 rounded-xl bg-surface-container-high/60 flex items-start gap-3">
          <Gavel className="w-5 h-5 text-primary shrink-0 mt-0.5" />
          <div>
            <span className="text-[13px] font-bold text-on-surface block">
              Qanooni Wazahat / Independent Civic Utility Notice
            </span>
            <p className="text-[13px] text-on-surface-variant mt-0.5">
              LastBell Pakistan ek independent civic transparency platform hai, kisi sarkari idare se taaluq nahi. Tamam circulars official public portals se verify kiye jaate hain.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
