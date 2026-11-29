import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { BottomNav } from "@/components/layout/BottomNav";
import { Footer } from "@/components/layout/Footer";
import { AlertModal, ToastHost } from "@/components/alerts/AlertModal";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://lastbell.pk";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "LastBell Pakistan – Sarkari Jobs & Deadline Alerts",
    template: "%s | LastBell",
  },
  description:
    "Apna shehar aur taleem chunein. NTS, PPSC aur FPSC ki nayi sarkari jobs aate hi free alert, aur last date se 2 din pehle reminder.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_PK",
    siteName: "LastBell",
    title: "LastBell Pakistan – Sarkari Jobs & Deadline Alerts",
    description:
      "Verified Pakistan government jobs with official apply links and 2-day deadline reminders.",
  },
};

export const viewport: Viewport = {
  themeColor: "#004465",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "LastBell",
      url: SITE_URL,
    },
    {
      "@type": "WebSite",
      name: "LastBell Pakistan",
      url: SITE_URL,
      potentialAction: {
        "@type": "SearchAction",
        target: `${SITE_URL}/jobs?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html className="h-full bg-surface" lang="en">
      <body className="bg-surface text-on-surface flex flex-col min-h-screen selection:bg-secondary-container selection:text-on-secondary-container">
        <script
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
          type="application/ld+json"
        />
        <Header />
        <main className="flex-1 flex flex-col relative w-full pt-14 pb-20 md:pb-0 bg-surface min-h-[calc(100vh-3.5rem)]">
          {children}
          <Footer />
        </main>
        <BottomNav />
        <AlertModal />
        <ToastHost />
      </body>
    </html>
  );
}
