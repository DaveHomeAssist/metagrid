import type { Metadata } from "next";
import { dmSans, ibmPlexSans, ibmPlexMono } from "@/lib/fonts";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import GridBackground from "@/components/GridBackground";
import ReadingTracker from "@/components/ReadingTracker";
import "./globals.css";

// GitHub Pages serves this app under /metagrid, but Next.js does not
// auto-prefix basePath onto metadata icons, so derive it explicitly.
const faviconBase =
  process.env.GITHUB_ACTIONS === "true" ||
  process.env.GITHUB_PAGES === "true" ||
  process.env.STATIC_EXPORT === "true"
    ? "/metagrid"
    : "";

export const metadata: Metadata = {
  metadataBase: new URL("https://davehomeassist.github.io/metagrid/"),
  alternates: { canonical: "https://davehomeassist.github.io/metagrid/" },
  title: {
    default: "Metagrid — Wireless Power Infrastructure",
    template: "%s | Metagrid",
  },
  icons: {
    icon: `${faviconBase}/favicon.svg`,
  },
  description:
    "Metagrid is engineering a hierarchical, safety-first wireless power network using metamaterials and adaptive control — delivering utility-scale energy to remote AI data centers without traditional last-mile wiring.",
  robots: { index: true, follow: true },
  openGraph: {
    title: "Metagrid — Wireless Power for AI Infrastructure",
    description:
      "Engineering wireless power delivery for remote AI data centers using metamaterials and adaptive control. Patent pending.",
    url: "https://davehomeassist.github.io/metagrid/",
    siteName: "Metagrid",
    type: "website",
    images: [
      {
        url: "https://davehomeassist.github.io/metagrid/og-image.svg",
        width: 1200,
        height: 630,
        alt: "Metagrid — Wireless Power for AI Infrastructure",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Metagrid — Wireless Power for AI Infrastructure",
    description:
      "Engineering wireless power delivery for remote AI data centers using metamaterials and adaptive control.",
    images: ["https://davehomeassist.github.io/metagrid/og-image.svg"],
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Metagrid",
  url: "https://davehomeassist.github.io/metagrid/",
  logo: "https://davehomeassist.github.io/metagrid/favicon.svg",
  description:
    "Metagrid is engineering a hierarchical, safety-first wireless power network using metamaterials and adaptive control — delivering utility-scale energy to remote AI data centers without traditional last-mile wiring.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${ibmPlexSans.variable} ${ibmPlexMono.variable}`}
    >
      <body className="bg-[#0a0c10] text-[#e8eaf0] antialiased min-h-screen overflow-x-hidden">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-[#00d4aa] focus:text-[#0a0c10] focus:rounded-lg focus:text-sm focus:font-semibold"
        >
          Skip to content
        </a>
        <GridBackground />
        <ReadingTracker />
        <Nav />
        <main id="main-content" className="pt-[60px]">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
