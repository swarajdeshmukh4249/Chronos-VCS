import type { Metadata, Viewport } from "next";
import Shell from "@/components/Shell";
// Self-hosted fonts: builds work offline and in CI.
import "@fontsource/bodoni-moda/latin-400-italic.css";
import "@fontsource/bodoni-moda/latin-500-italic.css";
import "@fontsource/funnel-display/latin-300.css";
import "@fontsource/funnel-display/latin-400.css";
import "@fontsource/funnel-display/latin-500.css";
import "@fontsource/funnel-sans/latin-400.css";
import "@fontsource/funnel-sans/latin-500.css";
import "@fontsource/funnel-sans/latin-600.css";
import "@fontsource/martian-mono/latin-300.css";
import "@fontsource/martian-mono/latin-400.css";
import "./globals.css";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://swarajdeshmukh4249.github.io/Chronos-VCS";
const DESC = "Chrono is a version control system that understands spreadsheets. It follows every formula, so it catches the merge that Git calls clean.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "Chrono — time travel for spreadsheets", template: "%s — Chrono" },
  description: DESC,
  openGraph: { title: "Chrono — time travel for spreadsheets", description: DESC, type: "website", siteName: "Chrono" },
  twitter: { card: "summary_large_image", title: "Chrono — time travel for spreadsheets", description: DESC },
};

export const viewport: Viewport = { themeColor: "#d9e1d8", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="locked">
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
