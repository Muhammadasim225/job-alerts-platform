import type { Metadata } from "next";
import { OG_IMAGE, OG_IMAGE_URL } from "@/lib/seo";
import Link from "next/link";
import { Home, ShieldCheck } from "lucide-react";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://lastbell.pk";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How DeadlineBell stores your email and alert preferences, why they are needed, and how you can stop or delete them.",
  alternates: { canonical: `${SITE_URL}/privacy` },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Privacy Policy",
    description: "How DeadlineBell stores your email and alert preferences, why they are needed, and how you can stop or delete them.",
    url: `${SITE_URL}/privacy`,
    type: "website",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    images: [OG_IMAGE_URL],
    title: "Privacy Policy",
    description: "How DeadlineBell stores your email and alert preferences, why they are needed, and how you can stop or delete them.",
  },
};

export default function PrivacyPage() {
  return (
    <div className="w-full max-w-[1140px] mx-auto px-4 md:px-8 py-5 flex flex-col gap-6">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-[14px] font-semibold text-on-surface-variant"
      >
        <Link href="/" className="hover:text-primary flex items-center gap-1">
          <Home className="w-3.5 h-3.5" />
          <span>Home</span>
        </Link>
        <span className="text-on-surface-variant">›</span>
        <span className="text-primary font-bold">Privacy Policy</span>
      </nav>

      <header className="flex flex-col gap-2 max-w-[65ch]">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-primary" />
          <h1 className="text-[24px] md:text-[30px] font-bold text-ink tracking-tight leading-tight">
            Privacy Policy
          </h1>
        </div>
        <p className="text-[14px] text-on-surface-variant">
          Aakhri update: 7 December 2026. DeadlineBell aap ki maloomat sirf wahi mehfooz karta hai jo
          free job alerts bhejne ke liye zaroori hai.
        </p>
      </header>

      <div className="flex flex-col gap-6 max-w-[65ch] text-[14px] leading-relaxed text-on-surface-variant">
        <section className="flex flex-col gap-2">
          <h2 className="text-[20px] font-bold text-on-surface">Hum kya mehfooz karte hain</h2>
          <ul className="list-disc pl-5 flex flex-col gap-1">
            <li>
              <strong className="text-on-surface">Email address</strong>. OTP se sign-in aur job
              alerts bhejne ke liye.
            </li>
            <li>
              <strong className="text-on-surface">Alert preferences</strong>. Job ki qisam,
              province, field, BPS range, umar aur keywords, taake sirf mutabiq jobs ki alert
              mile.
            </li>
            <li>
              <strong className="text-on-surface">Saved jobs aur reminders</strong>. Jo listings
              aap ne save ki hon.
            </li>
            <li>
              <strong className="text-on-surface">Error reports</strong>. Vacancy reference aur
              tafseel jo aap khud bhejte hain.
            </li>
          </ul>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-[20px] font-bold text-on-surface">Hum kya NAHI mangte</h2>
          <p>
            DeadlineBell kabhi password, CNIC number, payment details ya documents nahi mangta. Agar
            koi aap se DeadlineBell ke naam par ye maloomat mange, to wo fraud hai. Kabhi na dein aur
            official advert se tasdeeq karein.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-[20px] font-bold text-on-surface">Maloomat ka istemal</h2>
          <p>
            Aap ka email sirf un alerts aur reminders ke liye istemal hota hai jo aap ne khud
            chune hain. Hum aap ka data bechte nahi aur advertisers ko dete nahi. Is website par
            koi analytics ya tracking cookies nahi hain. Sirf aik session cookie (
            <span className="tabular-nums">lastbell_session</span>) jo aap ko signed-in rakhti
            hai.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-[20px] font-bold text-on-surface">Aap ka control</h2>
          <p>
            Aap <Link href="/settings" className="text-primary hover:underline font-semibold">Settings</Link> se
            apni alert preferences kisi bhi waqt badal ya band kar sakte hain, aur har alert email
            mein unsubscribe link hota hai. Sign out karne se session khatam ho jata hai.
          </p>
        </section>
      </div>

      <p className="text-[14px] leading-relaxed text-on-surface-variant max-w-[65ch]">
        DeadlineBell ek independent website hai, kisi sarkari idare se taaluq nahi. Hamesha official
        advert se confirm karein.
      </p>
    </div>
  );
}
