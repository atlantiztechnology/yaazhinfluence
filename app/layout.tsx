import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import {
  MotionProvider,
  ScrollProgress,
} from "@/components/motion/MotionPrimitives";
import { getPublicBrandConfig } from "@/content/brand";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-bricolage",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#070B14",
  width: "device-width",
  initialScale: 1,
};

export function generateMetadata(): Metadata {
  const brand = getPublicBrandConfig();
  const baseUrl = new URL(brand.siteUrl);

  return {
    metadataBase: baseUrl,
    title: {
      default: `${brand.agencyName} — Creator & Influencer Marketing Agency`,
      template: `%s | ${brand.agencyName}`,
    },
    description:
      "End-to-end creator and influencer marketing agency for brands, live events, product launches, and higher education (core specialty) with founder-led governance.",
    openGraph: {
      type: "website",
      siteName: brand.agencyName,
      title: `${brand.agencyName} — Creator & Influencer Marketing Agency`,
      description:
        "We plan, manage, and report on creator campaigns for modern brands, influencer events, and higher education with single-point accountability.",
    },
    twitter: {
      card: "summary_large_image",
      title: `${brand.agencyName} — Creator & Influencer Marketing Agency`,
      description:
        "Creator & influencer marketing across brands, live events, product drops, and our founding higher-education core.",
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const brand = getPublicBrandConfig();

  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${bricolage.variable} ${jakarta.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('yaazh-theme');if(t==='light'||t==='dark'){document.documentElement.dataset.theme=t;document.documentElement.style.colorScheme=t;}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="flex min-h-full flex-col bg-canvas text-ink font-body">
        <MotionProvider>
          <ScrollProgress />
          <SiteHeader brand={brand} />
          <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <SiteFooter brand={brand} />
        </MotionProvider>
      </body>
    </html>
  );
}
