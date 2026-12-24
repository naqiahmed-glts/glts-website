import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { ContactClickTracking } from "@/components/tracking";
import { business, SITE_URL } from "@/content/business";
import { services } from "@/content/services";
import "./globals.css";

const saira = localFont({ src: "./fonts/saira-semibold-latin.woff2", variable: "--font-saira", weight: "600", display: "swap" });
const inter = localFont({ src: "./fonts/inter-latin.woff2", variable: "--font-inter", weight: "100 900", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: business.name,
  // Phone numbers are linked by hand; stop iOS from linking part numbers.
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#102C3F" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-PK" className={`${inter.variable} ${saira.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col font-sans">
        <a href="#main" className="sr-only z-50 bg-white text-navy-deep px-4 py-3 font-semibold focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
          Skip to main content
        </a>
        <Header
          services={services.map((s) => ({ href: `/services/${s.slug}`, label: s.name }))}
          phone={{ href: business.phoneHref, display: business.phoneDisplay }}
          whatsapp={{ href: business.whatsappHref, display: business.whatsappDisplay }}
        />
        <main id="main" tabIndex={-1} className="flex-1 outline-none">{children}</main>
        <Footer />
        <ContactClickTracking />
      </body>
    </html>
  );
}
