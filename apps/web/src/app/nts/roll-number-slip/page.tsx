import type { Metadata } from "next";
import Link from "next/link";
import {
  BadgeCheck,
  BellRing,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FolderOpen,
  Gavel,
  Headset,
  HelpCircle,
  LockOpen,
  Mail,
  Phone,
  Send,
  Share2,
  ShieldCheck,
} from "lucide-react";
import { getListings } from "@/lib/api/client";
import { AlertTriggerButton } from "@/components/alerts/AlertTriggerButton";
import { SidebarAlertBox } from "@/components/listing/SidebarAlertBox";
import { NtsRollSlipFeed } from "@/components/nts/NtsRollSlipFeed";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "NTS Roll Number Slip 2026 – Download Link & Test Date",
  description:
    "National Testing Service (NTS) ki active roll number slips, test dates, centers list aur official nts.org.pk download links LastBell par.",
  alternates: { canonical: "/nts/roll-number-slip" },
  openGraph: {
    title: "NTS Roll Number Slip 2026 – Download Link & Test Date",
    description:
      "NTS ke tamam active projects ki roll number slips, test centers aur official nts.org.pk download guide.",
    url: "/nts/roll-number-slip",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "NTS Roll Number Slip 2026 – Download Link & Test Date",
    description:
      "Official NTS roll number slip download links, CNIC search guide aur test date alerts.",
  },
};

const DOWNLOAD_STEPS = [
  {
    n: "1",
    title: "Official Portal Open Karein",
    body: 'NTS ki official website nts.org.pk ke "List of Candidates / Roll No Slips" section par direct jayen. Kisi ghair tasdeeq shuda link par CNIC na likhein.',
  },
  {
    n: "2",
    title: "Apna Project Muntaqhib Karein",
    body: "List mein se apna mutalliqa department ya test project (e.g., NAT, GAT, ya Ministry Recruitment) search kar ke select karein.",
  },
  {
    n: "3",
    title: "13-Hanso Ka CNIC Number Darj Karein",
    body: "Apna CNIC number baghair dash (-) ke enter karein (e.g. 3520112345671) aur security captcha code verify karein.",
  },
  {
    n: "4",
    title: "A4 Size Print Out Nikalein",
    body: 'Screen par Roll Number Slip aane ke baad "Print" button par click karein aur saaf A4 white paper par print nikalen taake barcode aur photo wazeh ho.',
  },
  {
    n: "5",
    title: "Test Day Ki Tayyari Aur Zaroori Asnad",
    body: "Test wale din Asal CNIC aur Roll Number Slip lazmi sath le kar jayen. Mobile phones, smart watches aur calculators strictly prohibited hain.",
  },
];

const FAQS = [
  {
    q: "Agar CNIC enter karne par 'Record Not Found' aaye to kya karein?",
    a: "Pehle check karein ke aapne CNIC baghair dash (-) ke theek type kiya hai. Agar phir bhi record na aaye, to check karein ke application fee bank mein bar-waqt jama hua tha ya rejected list mein naam to nahi. Mazeed rehnumai ke liye NTS helpline 051-844-4441 par call karein.",
  },
  {
    q: "Kya NTS Roll Number slip daak (postal mail) ke zarye ghar aati hai?",
    a: "Nahi. NTS tamam tests ke liye physical postal slips dispatch nahi karta. Tamam candidates ko official website nts.org.pk se digital slip download kar ke khud print out nikalna hota hai.",
  },
  {
    q: "Agar test center tabdeel karwana ho to kya tareeqa hai?",
    a: "Test date se kam az kam 5 din pehle NTS query portal par ticket generate kar ke waja batana hoti hai. Ek dafa roll number slip issue ho jane ke baad center tabdeel karna aam tor par mumkin nahi hota.",
  },
  {
    q: "Test center par CNIC ke ilawa kaunse documents le jana zaroori hain?",
    a: "Aapke paas: 1) Printed A4 Roll Number Slip, 2) Original Asal CNIC (ya Asal Passport / Smart Card), aur 3) Transparent clip board sath Blue/Black ballpoint pen hona zaroori hai. Photocopy CNIC qabil-e-qabool nahi hai.",
  },
];

const LIFECYCLE_STAGES = [
  { step: "1. Applications", sub: "Closed & Verified", active: false },
  { step: "2. Scrutiny", sub: "Rejected List Live", active: false },
  { step: "3. Roll Slips Live", sub: "Aap Yahan Hain", active: true },
  { step: "4. Test Conduction", sub: "Centers Monitored", active: false },
  { step: "5. Provisional Key", sub: "48 Hours Post-Exam", active: false },
];

export default async function NtsRollNumberSlipPage() {
  const page = await getListings({ source: "nts", sort: "closing_soon", limit: 30 });
  const listings = page.items;
  const whatsappUrl =
    "https://api.whatsapp.com/send?text=" +
    encodeURIComponent(
      "NTS Roll Number Slip 2026 Active Projects List & Official Download Links: https://lastbell.pk/nts/roll-number-slip"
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
            name: "Roll Number Slip 2026",
            item: "https://lastbell.pk/nts/roll-number-slip",
          },
        ],
      },
      {
        "@type": "HowTo",
        name: "NTS Roll Number Slip Download Karne Ka Tareeqa",
        step: DOWNLOAD_STEPS.map((s) => ({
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
    <div className="w-full flex flex-col pb-16">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        type="application/ld+json"
      />

      {/* Top Utility Context Bar */}
      <section className="w-full bg-surface-container-low px-4 md:px-8 py-2.5 border-b border-outline-variant/20">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-[12px]">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-on-surface-variant flex-wrap font-semibold"
          >
            <Link href="/" className="hover:text-primary transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-outline" />
            <Link href="/commissions" className="hover:text-primary transition-colors">
              Commissions
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-outline" />
            <Link href="/nts" className="hover:text-primary transition-colors">
              NTS (National Testing Service)
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-outline" />
            <span className="text-primary font-bold">Roll Number Slip 2026</span>
          </nav>

          <div className="inline-flex items-center gap-1.5 text-primary bg-surface-container px-3 py-1 rounded-full font-semibold">
            <BadgeCheck className="w-4 h-4 text-primary" />
            <span>Verified against Official NTS Portal (nts.org.pk)</span>
          </div>
        </div>
      </section>

      {/* Primary Page Header + Quick Metrics Ribbon */}
      <header className="w-full bg-surface-container-lowest px-4 md:px-8 py-7 border-b border-outline-variant/20 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-2 text-[12px] font-semibold">
            <span className="px-3 py-1 rounded-full bg-surface-container text-primary uppercase tracking-wider">
              National Testing Service (Pakistan) · Lifecycle Tracker
            </span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="max-w-3xl">
              <h1 className="text-[24px] md:text-[32px] font-bold text-primary tracking-tight leading-tight">
                NTS Roll Number Slip 2026 – Download Link &amp; Test Date
              </h1>
              <p className="text-[15px] text-on-surface-variant leading-relaxed mt-2">
                National Testing Service (NTS) ke tamam active projects ki roll number slips, test
                centers ki fehrist aur ahem tareekhein. Hum official NTS portal ka direct download
                link faraham karte hain — koi middleman ya fake slips nahi.
              </p>
            </div>

            <div className="flex flex-wrap lg:flex-col items-start lg:items-end gap-2 shrink-0 text-[12px] font-semibold">
              <div className="inline-flex items-center gap-1.5 bg-surface-container px-3 py-1.5 rounded-lg text-primary">
                <FolderOpen className="w-4 h-4" />
                <span>{page.total} Active Projects Synced</span>
              </div>
              <div className="inline-flex items-center gap-1.5 bg-surface-container-high text-on-surface-variant px-3 py-1.5 rounded-lg">
                <LockOpen className="w-4 h-4" />
                <span>No Login Required For Search</span>
              </div>
            </div>
          </div>

          {/* Quick Metrics Ribbon */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-1">
            <div className="p-3.5 rounded-xl bg-surface-container-low">
              <span className="text-[12px] font-semibold text-on-surface-variant block">
                Search Mode
              </span>
              <span className="text-[16px] md:text-[18px] font-bold text-primary mt-0.5 block">
                CNIC Search (13 Digits)
              </span>
              <span className="font-mono text-[11px] text-secondary">Baghair Dash (-) ke</span>
            </div>
            <div className="p-3.5 rounded-xl bg-surface-container-low">
              <span className="text-[12px] font-semibold text-on-surface-variant block">
                Synced Projects
              </span>
              <span className="text-[16px] md:text-[18px] font-bold text-primary mt-0.5 block">
                {page.total} Active
              </span>
              <span className="font-mono text-[11px] text-secondary">Official NTS Feed</span>
            </div>
            <div className="p-3.5 rounded-xl bg-surface-container-low">
              <span className="text-[12px] font-semibold text-on-surface-variant block">
                Test Centers Network
              </span>
              <span className="text-[16px] md:text-[18px] font-bold text-primary mt-0.5 block">
                34+ Cities
              </span>
              <span className="font-mono text-[11px] text-secondary">All Div. Headquarters</span>
            </div>
            <div className="p-3.5 rounded-xl bg-surface-container-low">
              <span className="text-[12px] font-semibold text-on-surface-variant block">
                Postal Dispatch?
              </span>
              <span className="text-[16px] md:text-[18px] font-bold text-primary mt-0.5 block">
                Digital Only
              </span>
              <span className="font-mono text-[11px] text-secondary">Ghar daak nahi aati</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Dual-Column Lifecycle Layout */}
      <div className="max-w-7xl w-full mx-auto px-4 md:px-8 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6 min-w-0">
          <NtsRollSlipFeed listings={listings} />

          {/* NTS Testing Lifecycle Track */}
          <section className="p-5 rounded-xl bg-surface-container-lowest shadow-sm border border-outline-variant/20 flex flex-col gap-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2 className="text-[18px] font-bold text-primary">NTS Testing Lifecycle Track</h2>
              <span className="font-mono text-[12px] font-semibold text-secondary">
                Standard 5-Stage Flow
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {LIFECYCLE_STAGES.map((stage) => (
                <div
                  key={stage.step}
                  className={`p-3 rounded-lg flex flex-col justify-between ${
                    stage.active
                      ? "bg-primary-container text-on-primary shadow-sm"
                      : "bg-surface-container-low text-primary"
                  }`}
                >
                  <span className="text-[13px] font-bold leading-snug">{stage.step}</span>
                  <span
                    className={`text-[11px] mt-1 ${
                      stage.active ? "text-primary-fixed font-semibold" : "text-on-surface-variant"
                    }`}
                  >
                    {stage.sub}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Lifecycle Alert Prompt Card */}
          <section className="p-5 md:p-6 rounded-xl bg-surface-container border-2 border-primary/20 shadow-sm flex flex-col md:flex-row items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-tertiary-fixed flex items-center justify-center shrink-0 text-on-tertiary-fixed">
              <BellRing className="w-6 h-6" />
            </div>
            <div className="flex-1 flex flex-col gap-2">
              <h3 className="text-[18px] font-bold text-primary">
                Jab aap ke test ki roll number slip ya result aaye, hum bata dein?
              </h3>
              <p className="text-[14px] text-on-surface-variant">
                Free alert set karein. Roll slip upload hote hi aur result announce hote hi foran
                verified notification milega — baghair kisi spam ke.
              </p>
              <div className="pt-1">
                <AlertTriggerButton label="Haan, NTS Alert Bhejein" variant="hero" />
              </div>
            </div>
          </section>

          {/* Step-by-Step Guide Section */}
          <section className="p-5 md:p-6 rounded-xl bg-surface-container-lowest shadow-sm border border-outline-variant/20 flex flex-col gap-4">
            <div>
              <span className="px-2.5 py-1 rounded-full bg-surface-container text-primary text-[11px] font-bold uppercase">
                Download Rehnuma
              </span>
              <h2 className="text-[20px] font-bold text-primary tracking-tight mt-2">
                NTS Roll Number Slip Download Karne Ka Tareeqa (Official Portal Only)
              </h2>
              <p className="text-[13px] text-on-surface-variant mt-1">
                NTS ki official website se apni roll number slip hasil karne ke aasan marahil:
              </p>
            </div>
            <div className="flex flex-col gap-3">
              {DOWNLOAD_STEPS.map((s) => (
                <div
                  key={s.n}
                  className="flex items-start gap-3 p-3.5 rounded-lg bg-surface-container-low"
                >
                  <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center font-mono text-[14px] font-bold shrink-0">
                    {s.n}
                  </div>
                  <div>
                    <h3 className="text-[15px] font-bold text-primary">{s.title}</h3>
                    <p className="text-[13px] text-on-surface-variant mt-0.5 leading-relaxed">
                      {s.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Important Candidate Instructions Card */}
          <section className="p-5 rounded-xl bg-error-container text-on-error-container shadow-sm flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <Gavel className="w-5 h-5" />
              <h2 className="text-[17px] font-bold">
                Important Candidate Instructions (NTS Official Rules)
              </h2>
            </div>
            <ul className="list-disc list-inside space-y-1.5 text-[13px] leading-relaxed">
              <li>
                <strong>Reporting Time:</strong> Paper shuru hone se kam az kam 45 minute pehle test
                center pohnchna lazmi hai.
              </li>
              <li>
                <strong>Picture Mismatch:</strong> Agar slip par tasweer blur ya ghayab hai, to 2
                taaza passport size verified tasaveer aur Asal CNIC sath le kar jayen.
              </li>
              <li>
                <strong>Banned Items:</strong> Mobile phone, calculator, smart watch, bags ya
                electronic device hall ke andar le jana mana hai.
              </li>
              <li>
                <strong>Assigned Center:</strong> Candidate sirf usi center par test de sakta hai jo
                roll number slip par darj hai.
              </li>
            </ul>
          </section>

          {/* Frequently Asked Questions */}
          <section className="p-5 md:p-6 rounded-xl bg-surface-container-lowest shadow-sm border border-outline-variant/20 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-surface-container text-primary text-[11px] font-bold uppercase">
                  Aksar Poochay Janay Walay Sawalat
                </span>
                <h2 className="text-[18px] font-bold text-primary mt-1.5">
                  Frequently Asked Questions (NTS Slips 2026)
                </h2>
              </div>
              <HelpCircle className="w-6 h-6 text-secondary" />
            </div>
            <div className="flex flex-col gap-2.5">
              {FAQS.map((faq, idx) => (
                <details
                  key={faq.q}
                  open={idx === 0}
                  className="group p-3.5 rounded-lg bg-surface-container-low"
                >
                  <summary className="flex items-center justify-between text-[14px] font-semibold text-on-surface cursor-pointer list-none gap-2">
                    <span>{faq.q}</span>
                    <ChevronDown className="w-4 h-4 text-on-surface-variant shrink-0 group-open:rotate-180 transition-transform" />
                  </summary>
                  <p className="pt-2.5 text-[13px] text-on-surface-variant leading-relaxed">
                    {faq.a}
                  </p>
                </details>
              ))}
            </div>
          </section>
        </div>

        {/* Right Sticky Sidebar (4 cols) */}
        <aside className="lg:col-span-4 flex flex-col gap-4 lg:sticky lg:top-20">
          {/* Agency Summary Widget */}
          <div className="p-5 rounded-xl bg-surface-container-lowest shadow-sm border border-outline-variant/20 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-primary flex items-center justify-center text-on-primary text-[16px] font-bold shrink-0">
                NTS
              </div>
              <div>
                <h2 className="text-[17px] font-bold text-primary">National Testing Service</h2>
                <span className="font-mono text-[12px] text-secondary">
                  Pakistan Premier Testing Body
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2 text-[13px] divide-y divide-surface-container">
              <div className="flex justify-between items-start py-1.5 gap-2">
                <span className="text-on-surface-variant">Head Office:</span>
                <span className="text-on-surface font-semibold text-right max-w-[190px]">
                  Plot # 96, Street # 4, H-8/1, Islamabad
                </span>
              </div>
              <div className="flex justify-between items-center py-1.5">
                <span className="text-on-surface-variant">Synced Projects:</span>
                <span className="font-mono font-bold text-primary">{page.total} Projects</span>
              </div>
              <div className="flex justify-between items-center py-1.5">
                <span className="text-on-surface-variant">Download Mode:</span>
                <span className="font-semibold text-on-surface">CNIC Direct Search</span>
              </div>
              <div className="flex justify-between items-center py-1.5">
                <span className="text-on-surface-variant">Authority Status:</span>
                <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-[11px] font-semibold">
                  Autonomous Body
                </span>
              </div>
            </div>

            <a
              href="https://www.nts.org.pk"
              rel="noopener noreferrer"
              target="_blank"
              className="w-full h-11 px-4 rounded-lg bg-primary-container text-on-primary text-[13px] font-semibold hover:bg-primary transition-colors flex items-center justify-center gap-2 shadow-sm"
            >
              <span>Open Official NTS Portal</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

          <SidebarAlertBox orgLabel="NTS" cityLabel="Pakistan" />

          {/* Official Helpdesk */}
          <div className="p-5 rounded-xl bg-surface-container shadow-sm flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Headset className="w-5 h-5 text-primary" />
              <h3 className="text-[16px] font-bold text-primary">NTS Official Helpdesk Contacts</h3>
            </div>
            <p className="text-[13px] text-on-surface-variant">
              Roll number slip na milne ya ghalat data darj hone par official helpline par rabta karein:
            </p>
            <div className="flex flex-col gap-2 text-[13px]">
              <a
                href="tel:0518444441"
                className="p-2.5 rounded-lg bg-surface-container-lowest flex items-center justify-between hover:bg-surface-container-low transition-colors"
              >
                <span className="flex items-center gap-2 font-mono font-bold text-primary">
                  <Phone className="w-4 h-4 text-secondary" />
                  051-844-4441
                </span>
                <span className="text-[11px] font-semibold text-secondary">Official UAN</span>
              </a>
              <a
                href="mailto:query@nts.org.pk"
                className="p-2.5 rounded-lg bg-surface-container-lowest flex items-center justify-between hover:bg-surface-container-low transition-colors"
              >
                <span className="flex items-center gap-2 font-mono text-primary">
                  <Mail className="w-4 h-4 text-secondary" />
                  query@nts.org.pk
                </span>
                <span className="text-[11px] font-semibold text-secondary">Email Support</span>
              </a>
            </div>
          </div>

          {/* WhatsApp Share */}
          <div className="p-5 rounded-xl bg-surface-container-lowest shadow-sm border border-outline-variant/20 flex flex-col gap-2.5">
            <div className="flex items-center gap-2 text-primary font-bold text-[16px]">
              <Share2 className="w-4 h-4" />
              <span>Doston Ko Ittila Dein</span>
            </div>
            <p className="text-[13px] text-on-surface-variant">
              WhatsApp groups par roll number slips ki verified updates share karein taake kisi ki
              date miss na ho.
            </p>
            <a
              href={whatsappUrl}
              rel="noopener noreferrer"
              target="_blank"
              className="w-full h-11 px-4 rounded-lg bg-secondary text-on-primary text-[13px] font-semibold flex items-center justify-center gap-2 hover:bg-primary transition-colors shadow-sm"
            >
              <Send className="w-4 h-4" />
              <span>Share on WhatsApp</span>
            </a>
          </div>

          {/* Related Lifecycle Pages */}
          <div className="p-5 rounded-xl bg-surface-container-lowest shadow-sm border border-outline-variant/20 flex flex-col gap-2">
            <h3 className="text-[16px] font-bold text-primary">Related Testing Updates</h3>
            <div className="flex flex-col gap-1 text-[13px]">
              <Link
                href="/nts/result"
                className="p-2 rounded hover:bg-surface-container flex items-center justify-between text-on-surface-variant hover:text-primary transition-colors"
              >
                <span>NTS Result 2026 (Check by CNIC)</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
              <Link
                href="/ppsc/result"
                className="p-2 rounded hover:bg-surface-container flex items-center justify-between text-on-surface-variant hover:text-primary transition-colors"
              >
                <span>PPSC Written Test Results 2026</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
              <Link
                href="/fpsc"
                className="p-2 rounded hover:bg-surface-container flex items-center justify-between text-on-surface-variant hover:text-primary transition-colors"
              >
                <span>FPSC Admission Certificate &amp; Jobs</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
              <Link
                href="/commissions"
                className="p-2 rounded hover:bg-surface-container flex items-center justify-between text-on-surface-variant hover:text-primary transition-colors"
              >
                <span>All Commissions &amp; Testing Bodies</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </aside>
      </div>

      {/* Civic Integrity Transparency Banner */}
      <section className="max-w-7xl w-full mx-auto px-4 md:px-8 pt-6">
        <div className="p-5 rounded-xl bg-surface-container-lowest border border-outline-variant/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary-container text-on-primary flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-[16px] font-bold text-primary">
                Civic Integrity &amp; Zero-Data Retention Standard
              </h3>
              <p className="text-[13px] text-on-surface-variant max-w-3xl mt-0.5">
                LastBell Pakistan is an independent civic utility. Hum candidates ke CNIC ya
                password apne server par store nahi karte. Tamam download links direct official
                National Testing Service (nts.org.pk) server par redirect karte hain.
              </p>
            </div>
          </div>
          <span className="font-mono text-[12px] text-secondary font-bold shrink-0">
            100% Direct Official Links
          </span>
        </div>
      </section>
    </div>
  );
}
