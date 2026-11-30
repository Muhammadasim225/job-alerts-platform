import type { Metadata } from "next";
import Link from "next/link";
import {
  Ban,
  BellRing,
  CheckCircle2,
  CreditCard,
  EyeOff,
  FileCheck2,
  Gavel,
  Handshake,
  History,
  Home,
  Languages,
  Lock,
  Megaphone,
  RefreshCw,
  Shield,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { AboutReportForm } from "@/components/about/AboutReportForm";

export const metadata: Metadata = {
  title: "About LastBell — Trust, Verification & Privacy Policy",
  description:
    "LastBell Pakistan ek azaad, ghair-sarkari civic platform hai jo verified sarkari jobs, commissions aur deadlines 100% muft faraham karta hai.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "/" },
      { "@type": "ListItem", position: 2, name: "About LastBell", item: "/about" },
    ],
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full flex flex-col gap-10">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        type="application/ld+json"
      />

      {/* Top Breadcrumb Bar & Live Status */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-[13px] font-semibold text-outline"
        >
          <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
            <Home className="w-4 h-4" />
            <span>Home</span>
          </Link>
          <span className="text-outline-variant">/</span>
          <span className="text-on-surface">About LastBell</span>
        </nav>

        <div className="inline-flex items-center gap-2 px-3 py-1 bg-surface-container rounded-full text-secondary font-mono text-[12px] font-semibold">
          <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
          <span>Live Verification Node: PK Civic Gateway</span>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative w-full bg-surface-container-lowest rounded-xl p-6 sm:p-10 border border-outline-variant/20 overflow-hidden shadow-sm">
        <div className="relative z-10 max-w-4xl flex flex-col gap-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-surface-container-high rounded-full w-fit">
            <ShieldCheck className="w-4 h-4 text-primary" />
            <span className="text-[11px] uppercase tracking-wider text-primary font-bold">
              Civic Transparency &amp; Public Service
            </span>
          </div>

          <h1 className="text-[26px] md:text-[32px] leading-tight text-on-surface tracking-tight font-bold">
            LastBell Kaun Hai aur Hum Kya Karte Hain?
          </h1>

          <p className="text-[15px] md:text-[16px] text-on-surface-variant leading-relaxed">
            Ek azaad, ghair-sarkari civic platform jo Pakistani umeedwaron ko har nayi public sector vacancy, NTS/PPSC/FPSC advertisement, roll number slip aur deadline ki barwaqt khabar deta hai — 100% muft aur bila kisi jhanjhat ke.
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="px-3 py-1 bg-primary/10 text-primary text-[12px] rounded-full font-semibold">
              BPS Scale Accuracy
            </span>
            <span className="px-3 py-1 bg-primary/10 text-primary text-[12px] rounded-full font-semibold">
              Verified Gazette Links
            </span>
            <span className="px-3 py-1 bg-tertiary-fixed text-on-tertiary-fixed text-[12px] rounded-full font-semibold">
              Zero Clickbait Policy
            </span>
          </div>
        </div>

        {/* Live Trust Stats Bar */}
        <div className="mt-8 pt-6 border-t border-surface-container-high grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="flex flex-col gap-1 p-3.5 bg-surface-container-low rounded-lg">
            <div className="flex items-center gap-1.5 text-primary">
              <RefreshCw className="w-5 h-5" />
              <span className="text-[20px] font-bold">Official Portals</span>
            </div>
            <span className="text-[12px] text-on-surface font-semibold">Rozana Sync</span>
            <span className="text-[12px] text-outline">Scraped &amp; verified daily</span>
          </div>

          <div className="flex flex-col gap-1 p-3.5 bg-surface-container-low rounded-lg">
            <div className="flex items-center gap-1.5 text-emerald-700">
              <CreditCard className="w-5 h-5" />
              <span className="text-[20px] font-bold">Rs. 0</span>
            </div>
            <span className="text-[12px] text-on-surface font-semibold">Zero Rupees Charged</span>
            <span className="text-[12px] text-outline">Muft platform, no premium tier</span>
          </div>

          <div className="flex flex-col gap-1 p-3.5 bg-surface-container-low rounded-lg">
            <div className="flex items-center gap-1.5 text-primary">
              <Shield className="w-5 h-5" />
              <span className="text-[20px] font-bold">0 Passwords</span>
            </div>
            <span className="text-[12px] text-on-surface font-semibold">No CNIC Stored</span>
            <span className="text-[12px] text-outline">Sirf passwordless email OTP</span>
          </div>

          <div className="flex flex-col gap-1 p-3.5 bg-surface-container-low rounded-lg">
            <div className="flex items-center gap-1.5 text-tertiary">
              <BellRing className="w-5 h-5" />
              <span className="text-[20px] font-bold">48 Ghante</span>
            </div>
            <span className="text-[12px] text-on-surface font-semibold">Deadline Reminder</span>
            <span className="text-[12px] text-outline">Tareekh se 2 din pehle alert</span>
          </div>
        </div>
      </section>

      {/* Mission & Origin Story */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between p-6 bg-surface-container-lowest rounded-xl border border-outline-variant/20 shadow-sm">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2 text-primary text-[12px] uppercase tracking-wider font-bold">
              <History className="w-4 h-4" />
              <span>Mission &amp; Pas-e-Manzar</span>
            </div>
            <h2 className="text-[22px] md:text-[26px] font-bold text-on-surface">
              Kyun Shuru Kiya? Candidate Struggle ki Asal Kahani
            </h2>
            <div className="space-y-3 text-[14px] text-on-surface-variant leading-relaxed">
              <p>
                Pakistan bhar mein har maah hazaron qualified naujawan public sector aasaamion par apply karne ki koshish karte hain. Lekin unka sab se bara masla qualification nahi, balki{" "}
                <strong className="text-on-surface">maloomat ka bikhra aur ghalat nizam</strong> hai.
              </p>
              <p>
                Dhundhle newspaper scans, deceptive &quot;Download Here&quot; popups, aur WhatsApp par gardish karne wali fake dates ki wajah se umeedwaron ke chalan aur aakhri tareekhein zaya ho jati hain.
              </p>
            </div>
          </div>

          <div className="mt-6 p-4 rounded-xl bg-surface-container-high/60 flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-on-primary shrink-0">
              <Megaphone className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[14px] text-primary font-bold">
                &quot;Woh ghanti jo aakhri tareekh se pehle bajti hai&quot;
              </span>
              <p className="text-[13px] text-on-surface-variant mt-0.5">
                LastBell ka maqsad kisi ko job dilwana nahi, balki har mustahiq Pakistani ko deadline nikalne se pehle sachhi aur verifiable ittila faraham karna hai.
              </p>
            </div>
          </div>
        </div>

        {/* Comparison Card */}
        <div className="lg:col-span-5 flex flex-col p-6 bg-surface-container-low rounded-xl border border-outline-variant/20 justify-between gap-4">
          <div>
            <span className="text-[11px] text-outline uppercase tracking-wider font-bold">
              Farq Saaf Hai
            </span>
            <h3 className="text-[20px] font-bold text-on-surface mt-1 mb-4">
              Deceptive Portals vs LastBell
            </h3>
            <div className="space-y-2.5 text-[13px]">
              <div className="p-3 rounded-lg bg-surface-container-lowest flex items-start gap-2.5">
                <XCircle className="w-5 h-5 text-error shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-on-surface block">Doosray Portals</span>
                  <span className="text-on-surface-variant">
                    Dhundhle scans, clickbait headlines, popups, aur outdated dates.
                  </span>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-surface-container-lowest flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-on-surface block">LastBell Pakistan</span>
                  <span className="text-on-surface-variant">
                    Direct official gazette verify, zero banner ads, verified challan info.
                  </span>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-surface-container-lowest flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-on-surface block">Transparent Deadlines</span>
                  <span className="text-on-surface-variant">
                    Har post par exact countdown aur 48-ghante pehle reminder.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Step Verification Pipeline */}
      <section className="bg-surface-container-lowest p-6 sm:p-8 rounded-xl border border-outline-variant/20 shadow-sm space-y-6">
        <div className="max-w-3xl space-y-1">
          <span className="text-[12px] text-primary uppercase tracking-wider font-bold">
            Transparency Pipeline
          </span>
          <h2 className="text-[22px] md:text-[26px] font-bold text-on-surface">
            Data Kahan Se Aata Hai? Our 3-Step Verification Gate
          </h2>
          <p className="text-[14px] text-on-surface-variant">
            LastBell par koi bhi notice baghair tasdeeq ke publish nahi hota.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              n: "01",
              tag: "HOURLY SYNC",
              title: "Official Gazette & Portal Monitoring",
              desc: "Official federal/provincial portals aur testing bodies ke announcements rozana monitor kiye jaate hain.",
            },
            {
              n: "02",
              tag: "DIRECT FEEDS",
              title: "Direct Testing Portal Feeds",
              desc: "NTS, PPSC, FPSC, SPSC, KPPSC aur BPSC se raw advertisement PDFs aur corrigendums ingest kiye jaate hain.",
            },
            {
              n: "03",
              tag: "VERIFIED GATE",
              title: "Cross-Check & Source Link",
              desc: "BPS scale, challan fee, aakhri tareekh aur official apply URL har listing ke sath attach ki jati hai.",
            },
          ].map((step) => (
            <div
              key={step.n}
              className="flex flex-col gap-3 p-5 bg-surface-container-low rounded-xl"
            >
              <div className="flex items-center justify-between">
                <span className="w-8 h-8 rounded-full bg-primary text-on-primary font-bold flex items-center justify-center font-mono text-[13px]">
                  {step.n}
                </span>
                <span className="px-2 py-0.5 bg-surface-container text-outline font-mono text-[11px] rounded">
                  {step.tag}
                </span>
              </div>
              <h3 className="text-[16px] font-bold text-on-surface">{step.title}</h3>
              <p className="text-[13px] text-on-surface-variant leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>

        <div className="p-4 rounded-lg bg-surface-container-high/70 flex items-center gap-3">
          <FileCheck2 className="w-5 h-5 text-primary shrink-0" />
          <p className="text-[13px] text-on-surface">
            <strong>Strict Editorial Disclosure:</strong> Hum kabhi bhi unverified social media screenshots ya WhatsApp rumors publish nahi karte.
          </p>
        </div>
      </section>

      {/* 4 Red Lines */}
      <section className="space-y-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-error text-[12px] uppercase tracking-wider font-bold">
            <ShieldAlert className="w-4 h-4" />
            <span>Candidate Protection Charter</span>
          </div>
          <h2 className="text-[22px] md:text-[26px] font-bold text-on-surface mt-1">
            Hum Kya KABHI Nahi Karte (Our Red Lines)
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              icon: Ban,
              title: "1. Koi Fee Ya Payment Nahi",
              desc: "LastBell par tamam listings aur alerts 100% muft hain. Testing agency challan sirf official bank/1Link par jama hota hai.",
            },
            {
              icon: Lock,
              title: "2. Koi Password Ya CNIC Nahi",
              desc: "Hum kabhi 13-digit CNIC ya passwords store nahi karte. Account system sirf 6-digit email OTP par chalta hai.",
            },
            {
              icon: EyeOff,
              title: "3. Data Selling Par Pabandi",
              desc: "Kisi marketing agency ya coaching center ko candidate emails farokht nahi kiye jaate.",
            },
            {
              icon: ShieldCheck,
              title: "4. 100% Ad-Free Clean Layout",
              desc: "Koi deceptive 'Start Download' popup ya slow tracker nahi — 3G/4G budget phone par bhi fast loading.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="p-5 bg-surface-container-lowest rounded-xl border border-outline-variant/20 shadow-sm flex items-start gap-3.5"
              >
                <div className="w-10 h-10 rounded-lg bg-error-container text-on-error-container flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-[16px] font-bold text-on-surface">{item.title}</h3>
                  <p className="text-[13px] text-on-surface-variant mt-1 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bilingual & Radical Honesty */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 bg-surface-container-low rounded-xl space-y-2">
          <div className="flex items-center gap-2 text-primary font-bold text-[14px]">
            <Languages className="w-4 h-4" />
            <span>Bilingual Communication Standard</span>
          </div>
          <p className="text-[13px] text-on-surface-variant leading-relaxed">
            BPS scales, degrees aur official designations precise English mein jabke alerts aur apply guides aam fahem Roman Urdu mein hoti hain.
          </p>
        </div>
        <div className="p-5 bg-surface-container-low rounded-xl space-y-2">
          <div className="flex items-center gap-2 text-secondary font-bold text-[14px]">
            <Handshake className="w-4 h-4" />
            <span>Radical Honesty &amp; Limitations</span>
          </div>
          <p className="text-[13px] text-on-surface-variant leading-relaxed">
            Hum official idara nahi hain — LastBell sirf ek honest notice-board hai jo har vacancy ka asal official portal link dikhata hai.
          </p>
        </div>
      </section>

      {/* Contact & Report Error */}
      <section className="bg-surface-container-lowest p-6 sm:p-8 rounded-xl border border-outline-variant/20 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-3">
            <span className="text-[12px] text-tertiary uppercase tracking-wider font-bold">
              Rapid Response SLA
            </span>
            <h2 className="text-[22px] md:text-[26px] font-bold text-on-surface">
              Ghalti Batayein ya Raabta Karein
            </h2>
            <p className="text-[14px] text-on-surface-variant leading-relaxed">
              Agar kisi Commission ne aakhri tareekh mein tosee (corrigendum) ki ho ya fee amount tabdeel hua ho to foran aagah karein.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <div className="p-3.5 bg-surface-container-low rounded-lg flex-1">
                <span className="text-[11px] text-outline uppercase font-bold">
                  General Civic Desk
                </span>
                <div className="font-mono text-[14px] text-primary font-bold mt-0.5">
                  contact@lastbell.pk
                </div>
              </div>
              <div className="p-3.5 bg-surface-container-low rounded-lg flex-1">
                <span className="text-[11px] text-outline uppercase font-bold">
                  Corrigendum Escalation
                </span>
                <div className="font-mono text-[14px] text-primary font-bold mt-0.5">
                  verify@lastbell.pk
                </div>
              </div>
            </div>
          </div>

          <AboutReportForm />
        </div>
      </section>

      {/* CTA Banner */}
      <section className="p-6 sm:p-8 bg-tertiary-fixed text-on-tertiary-fixed rounded-xl flex flex-col md:flex-row items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-tertiary text-on-tertiary flex items-center justify-center shrink-0 shadow-md">
            <BellRing className="w-7 h-7" />
          </div>
          <div>
            <h3 className="text-[18px] md:text-[20px] font-bold">
              Aap bhi be-fikar ho jayein — Free Job Alert Lagayein
            </h3>
            <p className="text-[13px] text-on-tertiary-fixed-variant max-w-xl mt-0.5">
              Apne shehar aur taleem ke mutabiq alerts set karein aur deadline se 48 ghante pehle reminder paayein.
            </p>
          </div>
        </div>
        <Link
          href="/alerts/new"
          className="w-full md:w-auto px-6 h-12 bg-primary text-on-primary text-[14px] font-bold rounded-lg hover:bg-primary-container transition-colors inline-flex items-center justify-center gap-2 shrink-0 shadow-sm"
        >
          <BellRing className="w-4 h-4" />
          <span>Free Alert Set Karein</span>
        </Link>
      </section>

      {/* Mandatory Civic Disclaimer */}
      <section className="p-5 rounded-xl bg-surface-container-high/60 flex items-start gap-3">
        <Gavel className="w-5 h-5 text-primary shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="text-[13px] font-bold uppercase tracking-wider text-on-surface">
            Mandatory Civic Disclaimer / Qanooni Wazahat
          </h4>
          <p className="text-[13px] text-on-surface-variant leading-relaxed">
            LastBell Pakistan is an independent, non-governmental civic technology platform and is not affiliated with FPSC, PPSC, SPSC, KPPSC, BPSC, NTS, or any government department. Candidates must always verify closing dates and challan details from the primary issuing authority before applying.
          </p>
        </div>
      </section>
    </div>
  );
}
