import Link from "next/link";
import {
  ArrowRight,
  BellRing,
  Building2,
  CheckCircle2,
  ChevronDown,
  FileCheck2,
  Landmark,
  ShieldCheck,
  Sparkles,
  Timer,
} from "lucide-react";
import { getHubs, getListings, getStats } from "@/lib/api/client";
import { AlertTriggerButton } from "@/components/alerts/AlertTriggerButton";
import { LastBellLogo } from "@/components/layout/LastBellLogo";
import { ListingCard } from "@/components/listing/ListingCard";

export const revalidate = 300;

const COMMISSIONS = [
  { slug: "/nts", label: "NTS Testing" },
  { slug: "/ppsc", label: "PPSC Punjab" },
  { slug: "/fpsc", label: "FPSC Federal" },
  { slug: "/org/spsc", label: "SPSC Sindh" },
  { slug: "/org/kppsc", label: "KPPSC Khyber" },
  { slug: "/org/etea", label: "ETEA KPK" },
];

const POPULAR_AGENCIES = [
  { slug: "/org/pak-army", label: "Pak Army" },
  { slug: "/org/punjab-police", label: "Police Forces" },
  { slug: "/org/fia", label: "FIA" },
  { slug: "/org/nadra", label: "NADRA" },
  { slug: "/org/wapda", label: "WAPDA" },
  { slug: "/org/asf", label: "ASF Airport" },
  { slug: "/org/ministry-of-defence", label: "Ministry of Defence" },
];

const FAQS = [
  {
    q: "Kya LastBell par alert bilkul free hai?",
    a: "Haan, yeh khidmat 100% muft hai. Hum kisi bhi student ya applicant se fees, bank account ya CNIC number talab nahi karte.",
  },
  {
    q: "Last date ka reminder kab milta hai?",
    a: "Har verified vacancy ki aakhri tareekh se theek 2 din pehle aapke email aur mobile portal par prompt alert bhej diya jata hai taake challan jama karwane ka waqt mil sake.",
  },
  {
    q: "Kya yahan private jobs bhi hoti hain?",
    a: "Nahi, LastBell par sirf verified public-sector (Federal & Provincial Government) asamiyan aur recognized institutes ke admissions shamil kiye jaate hain.",
  },
  {
    q: "Apply kaise karna hota hai?",
    a: 'Har listing card par direct "Details & Apply" ka button mojood hai, jo aapko mutaaliqa Testing Agency (NTS, PPSC, FPSC) ya sarkari web portal ke asoolon par le jata hai.',
  },
  {
    q: "Job advertisement kahan se aati hai?",
    a: "Hum rozana official commission websites aur govt gazettes ke through posts ko verify karte hain. Koi bhi unverified ya social media rumour list nahi hoti.",
  },
];

export default async function HomePage() {
  const [stats, hubs, urgent, fresh] = await Promise.all([
    getStats(),
    getHubs(),
    getListings({ sort: "closing_soon", limit: 6 }),
    getListings({ sort: "newest", limit: 6 }),
  ]);

  const cityHubs = hubs.filter((h) => h.kind === "city").slice(0, 8);
  const topCities = cityHubs.slice(0, 5);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        type="application/ld+json"
      />

      {/* ABOVE THE FOLD HERO */}
      <section className="w-full px-4 md:px-8 pt-4 pb-6 flex flex-col gap-4">
        <div className="inline-flex items-center gap-1.5 self-start px-2.5 py-0.5 rounded-full bg-surface-container-high text-primary">
          <ShieldCheck className="w-4 h-4 text-tertiary-fixed-dim" />
          <span className="text-[12px] font-semibold tracking-wide">
            100% Tasdeeq Shuda Sarkari Asamiyan
          </span>
        </div>

        <div className="flex flex-col gap-1.5 max-w-2xl">
          <h1 className="text-[24px] md:text-[32px] leading-tight font-bold text-on-surface tracking-tight">
            Sarkari job ki last date ab kabhi miss nahi hogi.
          </h1>
          <p className="text-[14px] md:text-[16px] text-on-surface-variant leading-relaxed">
            Apna shehar aur taleem chunein. Nayi job aate hi free alert, aur last date se 2 din pehle reminder.
          </p>
        </div>

        <div>
          <AlertTriggerButton label="Free alert lagayein" variant="hero" />
        </div>

        <div className="p-2.5 bg-surface-container-low rounded-lg flex flex-col md:flex-row md:items-center gap-2 md:gap-6">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-secondary flex-shrink-0" />
            <span className="text-[12px] font-semibold text-on-surface">
              Aaj <strong className="font-mono font-bold text-primary">{stats.checked_today}</strong> jobs check ki gayin
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-secondary flex-shrink-0" />
            <span className="text-[12px] font-semibold text-on-surface">
              Har job ke saath official apply link
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-secondary flex-shrink-0" />
            <span className="text-[12px] font-semibold text-on-surface">
              Koi fee nahi, koi CNIC darkar nahi
            </span>
          </div>
        </div>

        {/* Quick Browse Chips */}
        <div className="flex flex-col gap-2 pt-1">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-outline uppercase tracking-wider">
              Quick Filter
            </span>
            <span className="md:hidden text-[12px] font-semibold text-secondary">
              Scroll karein →
            </span>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 md:mx-0 md:px-0 md:flex-wrap no-scrollbar">
            {(topCities.length > 0
              ? topCities
              : [
                  { slug: "karachi", label: "Karachi", open_count: 0 },
                  { slug: "lahore", label: "Lahore", open_count: 0 },
                  { slug: "islamabad", label: "Islamabad", open_count: 0 },
                  { slug: "rawalpindi", label: "Rawalpindi", open_count: 0 },
                  { slug: "multan", label: "Multan", open_count: 0 },
                ]
            ).map((c) => (
              <Link
                key={c.slug}
                href={`/jobs/${c.slug}`}
                className="flex-shrink-0 px-3 py-1.5 rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface text-[12px] font-semibold transition-colors"
              >
                {c.label}{" "}
                <span className="text-secondary font-mono font-bold">({c.open_count})</span>
              </Link>
            ))}
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 md:mx-0 md:px-0 md:flex-wrap no-scrollbar">
            {[
              { href: "/nts", label: "NTS" },
              { href: "/ppsc", label: "PPSC" },
              { href: "/fpsc", label: "FPSC" },
              { href: "/org/pak-army", label: "Pak Army" },
              { href: "/org/punjab-police", label: "Punjab Police" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex-shrink-0 px-3 py-1.5 rounded-full bg-surface-container-high hover:bg-secondary-container text-on-surface text-[12px] font-semibold transition-colors"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="#browse-section"
              className="flex-shrink-0 px-3 py-1.5 rounded-full bg-primary-container text-on-primary text-[12px] font-semibold flex items-center gap-1"
            >
              + Aur Shehar
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 1: Jald Band Ho Rahi Hain */}
      <section className="w-full px-4 md:px-8 py-4 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Timer className="w-5 h-5 text-error" />
            <h2 className="text-[18px] font-semibold text-on-surface">
              Jald band ho rahi hain{" "}
              <span className="text-error font-mono font-bold">({stats.closing_in_7_days})</span>
            </h2>
          </div>
          <Link
            href="/jobs?sort=closing_soon"
            className="text-[12px] font-bold text-secondary hover:text-primary flex items-center gap-0.5"
          >
            <span>Sab dekhein</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {urgent.items.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {urgent.items.map((item) => (
              <ListingCard key={item.id} item={item} variant="urgent" />
            ))}
          </div>
        ) : (
          <div className="p-4 bg-surface-container-lowest rounded-xl text-[14px] text-on-surface-variant">
            Abhi koi urgent closing listing database mein mojood nahi. Nayi scrape ke baad yahan nazar aayengi.
          </div>
        )}
      </section>

      {/* Mid-Page Brand Verification Card */}
      <section className="w-full px-4 md:px-8 my-2">
        <div className="p-3 bg-surface-container rounded-xl flex items-center gap-3">
          <LastBellLogo className="h-10 w-10 flex-shrink-0" />
          <div className="flex flex-col">
            <span className="text-[14px] font-semibold text-primary">Aapka Mehfooz Guide</span>
            <span className="text-[14px] text-on-surface-variant">
              Har notification direct official commission website aur advert se check ki jati hai.
            </span>
          </div>
        </div>
      </section>

      {/* SECTION 2: Aaj Ki Nayi Jobs */}
      <section className="w-full px-4 md:px-8 py-4 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-5 h-5 text-primary" />
            <h2 className="text-[18px] font-semibold text-on-surface">
              Aaj ki nayi jobs{" "}
              <span className="text-primary font-mono font-bold">({fresh.total})</span>
            </h2>
          </div>
          <Link
            href="/jobs?sort=newest"
            className="text-[12px] font-bold text-secondary hover:text-primary flex items-center gap-0.5"
          >
            <span>Sab dekhein</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {fresh.items.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {fresh.items.map((item) => (
              <ListingCard key={item.id} item={item} variant="fresh" />
            ))}
          </div>
        ) : (
          <div className="p-4 bg-surface-container-lowest rounded-xl text-[14px] text-on-surface-variant">
            Abhi koi nayi listing database mein mojood nahi.
          </div>
        )}
      </section>

      {/* SECTION 3: Shobajaat & Directories */}
      <section className="w-full px-4 md:px-8 py-4 flex flex-col gap-4" id="browse-section">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-[20px] font-semibold text-on-surface">Shobajaat &amp; Directories</h2>
          <p className="text-[14px] text-on-surface-variant">
            Apne marghoob idare ya shehar ke hisab se listings browse karein.
          </p>
        </div>

        {/* Shehar Hub */}
        <div className="bg-surface-container-lowest p-3 md:p-4 rounded-xl shadow-sm flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-primary" />
              <h3 className="text-[18px] font-semibold text-on-surface">Shehar (Cities)</h3>
            </div>
            <span className="text-[12px] font-semibold text-outline">
              {cityHubs.length || 8} Markaz
            </span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 pt-1">
            {(cityHubs.length > 0
              ? cityHubs
              : [
                  { slug: "karachi", label: "Karachi", open_count: 0 },
                  { slug: "lahore", label: "Lahore", open_count: 0 },
                  { slug: "islamabad", label: "Islamabad", open_count: 0 },
                  { slug: "rawalpindi", label: "Rawalpindi", open_count: 0 },
                  { slug: "multan", label: "Multan", open_count: 0 },
                  { slug: "faisalabad", label: "Faisalabad", open_count: 0 },
                  { slug: "peshawar", label: "Peshawar", open_count: 0 },
                  { slug: "quetta", label: "Quetta", open_count: 0 },
                ]
            ).map((c) => (
              <Link
                key={c.slug}
                href={`/jobs/${c.slug}`}
                className="p-2.5 bg-surface-container-low rounded-lg flex items-center justify-between hover:bg-surface-container transition-colors"
              >
                <span className="text-[14px] text-on-surface">{c.label}</span>
                <span className="font-mono text-[14px] text-primary font-bold">
                  {c.open_count}
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Commissions & Testing Hub */}
        <div
          id="commissions"
          className="bg-surface-container-lowest p-3 md:p-4 rounded-xl shadow-sm flex flex-col gap-2"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-secondary" />
              <h3 className="text-[18px] font-semibold text-on-surface">
                Commissions &amp; Testing
              </h3>
            </div>
            <span className="text-[12px] font-semibold text-outline">6 Testing Bodies</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 pt-1">
            {COMMISSIONS.map((c) => (
              <Link
                key={c.slug}
                href={c.slug}
                className="p-2.5 bg-surface-container-low rounded-lg flex items-center justify-between hover:bg-surface-container transition-colors"
              >
                <span className="text-[14px] text-on-surface">{c.label}</span>
                <ArrowRight className="w-4 h-4 text-secondary" />
              </Link>
            ))}
          </div>
        </div>

        {/* Popular Idare Hub */}
        <div className="bg-surface-container-lowest p-3 md:p-4 rounded-xl shadow-sm flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Landmark className="w-5 h-5 text-tertiary" />
              <h3 className="text-[18px] font-semibold text-on-surface">
                Popular Idare (Agencies)
              </h3>
            </div>
            <span className="text-[12px] font-semibold text-outline">Federal &amp; Prov</span>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            {POPULAR_AGENCIES.map((org) => (
              <Link
                key={org.slug}
                href={org.slug}
                className="px-3 py-2 bg-surface-container-low rounded-lg text-[14px] text-on-surface flex items-center gap-2 hover:bg-surface-container transition-colors"
              >
                <span>{org.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: Explainer Block */}
      <section className="mx-4 md:mx-8 my-3 px-4 py-6 bg-surface-container-low flex flex-col gap-5 rounded-2xl">
        <div className="flex flex-col gap-1 text-center items-center">
          <span className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center text-on-secondary-container mb-1">
            <BellRing className="w-5 h-5" />
          </span>
          <h2 className="text-[20px] font-semibold text-on-surface">
            Alert kaise kaam karta hai?
          </h2>
          <p className="text-[14px] text-on-surface-variant max-w-md">
            3 aasan tareeqon se bina kisi mushkil ke deadline tak ba-khabar rahein.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            {
              step: "1",
              title: "Shehar aur taleem chunein",
              desc: "Matric, Inter, ya Bachelor ke mutabiq relevant vacancies ka intikhab karein.",
            },
            {
              step: "2",
              title: "Email confirm karein",
              desc: "6-digit OTP code ke zariye tasdeeq karein. Koi password ya CNIC number nahi chahiye.",
            },
            {
              step: "3",
              title: "Waqt par Reminder paayein",
              desc: "Nayi job aate hi alert, aur application ki last date se 2 din pehle bell notification.",
            },
          ].map((s) => (
            <div
              key={s.step}
              className="flex items-start gap-3 p-3 bg-surface-container-lowest rounded-xl shadow-sm"
            >
              <div className="w-8 h-8 rounded-full bg-primary text-on-primary font-mono text-[14px] flex items-center justify-center flex-shrink-0 font-bold">
                {s.step}
              </div>
              <div className="flex flex-col gap-0.5">
                <h3 className="text-[14px] font-semibold text-on-surface">{s.title}</h3>
                <p className="text-[14px] text-on-surface-variant">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-center">
          <AlertTriggerButton label="Apna Alert Configure Karein" variant="secondary" />
        </div>
      </section>

      {/* SECTION 5: FAQ Accordion */}
      <section className="w-full px-4 md:px-8 py-4 flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-[20px] font-semibold text-on-surface">Aam Maloomat (FAQs)</h2>
          <p className="text-[14px] text-on-surface-variant">
            Umeedwaron ke aksar pooche gaye sawalat ke mustanad jawabat.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          {FAQS.map((item, idx) => (
            <details
              key={item.q}
              open={idx === 0}
              className="group bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden"
            >
              <summary className="p-3.5 flex items-center justify-between cursor-pointer list-none select-none">
                <span className="text-[14px] text-on-surface font-semibold pr-2">{item.q}</span>
                <ChevronDown className="w-5 h-5 text-outline group-open:rotate-180 transition-transform flex-shrink-0" />
              </summary>
              <div className="px-3.5 pb-3.5 text-[14px] text-on-surface-variant leading-relaxed">
                {item.a}
              </div>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
