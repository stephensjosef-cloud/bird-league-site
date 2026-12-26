import type { Metadata } from "next";
import CountVisit from "@/components/CountVisit";
import "./globals.css";

const description = "Fantasy leagues for birders. Every bird you log scores points, and rarer birds score more.";

// The link preview picture is app/opengraph-image.tsx; Next adds it to both
// openGraph and twitter below. metadataBase makes its URL absolute in
// production. A Vercel preview deployment uses its own URL instead.
// Safari's App Store banner on iPhone, only once the app is on sale
// (NEXT_PUBLIC_APP_STORE_LIVE, lib/install.ts; SITE-LAUNCH-1).
const appStoreLive = process.env.NEXT_PUBLIC_APP_STORE_LIVE === '1';

export const metadata: Metadata = {
  metadataBase: new URL("https://birdleague.app"),
  title: "Bird League",
  description,
  openGraph: {
    title: "Bird League",
    description: "Fantasy birding. Real birds.",
    siteName: "Bird League",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bird League",
    description: "Fantasy birding. Real birds.",
  },
  ...(appStoreLive ? { itunes: { appId: "6778868680" } } : {}),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        {children}
        <CountVisit />
      </body>
    </html>
  );
}
