import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { BottomNav } from "@/components/layout/BottomNav";
import { Footer } from "@/components/layout/Footer";
import { AlertModal, ToastHost } from "@/components/alerts/AlertModal";
import { LiveFeedRefresher } from "@/components/common/LiveFeedRefresher";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://lastbell.pk";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "LastBell Pakistan – Verified Government Jobs & Deadline Alerts",
    template: "%s | LastBell",
  },
  description:
    "Apna shehar aur taleem chunein. PPSC, FPSC, NTS, NADRA aur AIOU ki verified government jobs aate hi free alert, aur last date se 2 din pehle reminder.",
  keywords: [
    "LastBell Pakistan",
    "Pakistan government jobs",
    "PPSC jobs",
    "FPSC jobs",
    "NTS jobs",
    "NADRA jobs",
    "AIOU jobs",
    "job deadline alerts Pakistan",
  ],
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_PK",
    url: SITE_URL,
    siteName: "LastBell",
    title: "LastBell Pakistan – Verified Government Jobs & Deadline Alerts",
    description:
      "Verified Pakistan government jobs with official apply links and 2-day deadline reminders.",
  },
  twitter: {
    card: "summary_large_image",
    title: "LastBell Pakistan – Verified Government Jobs & Deadline Alerts",
    description:
      "Verified Pakistan government jobs with official apply links and 2-day deadline reminders.",
  },
};

export const viewport: Viewport = {
  themeColor: "#0F5C85",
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
    <html className="h-full bg-background" lang="en">
      <body className="bg-background text-on-surface flex flex-col min-h-screen selection:bg-secondary-container selection:text-on-secondary-container">
        <script
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
          type="application/ld+json"
        />
        <LiveFeedRefresher />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-[14px] focus:font-bold focus:text-on-primary"
        >
          Skip to main content
        </a>
        <Header />
        <main
          id="main-content"
          className="flex-1 flex flex-col relative w-full pt-14 pb-20 md:pb-0 bg-background min-h-[calc(100vh-3.5rem)]"
        >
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
