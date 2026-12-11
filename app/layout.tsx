import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/navigation/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { FavoritesProvider } from "@/components/shared/FavoritesContext";
import { ImmersiveProvider } from "@/components/shared/ImmersiveContext";
import { ArchitecturalPreloader } from "@/components/shared/ArchitecturalPreloader";
import { ConversionDock } from "@/components/shared/ConversionDock";
import { FloatingPropertySearch } from "@/components/shared/FloatingPropertySearch";
import { ScrollProgressRail } from "@/components/shared/MotionPrimitives";
import { ArchitecturalCursor } from "@/components/shared/ArchitecturalCursor";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.shreejirealtors.com"),
  title: {
    default: "Shreeji Realtors | Where Life Finds Its Address",
    template: "%s | Shreeji Realtors",
  },
  description:
    "Luxury residential and commercial real estate consultancy in Ahmedabad, Gujarat. Explore curated residences, landmark developments, and advisory services.",
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Shreeji Realtors",
    title: "Shreeji Realtors | Where Life Finds Its Address",
    description:
      "Luxury residential and commercial real estate consultancy in Ahmedabad, Gujarat.",
    images: [{ url: "/images/hero-architecture.jpg", width: 1200, height: 630 }],
  },
  icons: {
    icon: [
      { url: "/branding/favicon/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/branding/favicon/apple-touch-icon.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${inter.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-canvas text-brand-black antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "RealEstateAgent",
              name: "Shreeji Realtors",
              url: "https://www.shreejirealtors.com",
              slogan: "Where Life Finds Its Address.",
              address: {
                "@type": "PostalAddress",
                addressLocality: "Ahmedabad",
                addressRegion: "GJ",
                addressCountry: "IN",
              },
            }),
          }}
        />
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <ImmersiveProvider>
          <ArchitecturalPreloader />
          <ScrollProgressRail />
          <ArchitecturalCursor />
          <FavoritesProvider>
            <SiteHeader />
            <main id="main-content" tabIndex={-1} className="flex-1">
              {children}
            </main>
            <SiteFooter />
            <ConversionDock />
            <FloatingPropertySearch />
          </FavoritesProvider>
        </ImmersiveProvider>
      </body>
    </html>
  );
}
