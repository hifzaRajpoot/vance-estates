import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Inter } from "next/font/google";
import "./globals.css";
import { EstateProvider } from "@/components/EstateProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ConsultationModal } from "@/components/ConsultationModal";
import { CompareBar } from "@/components/CompareBar";
import { ScrollProgressBar } from "@/components/MotionPrimitives";
import { getAllProperties } from "@/lib/repository";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const siteUrl = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000");
  } catch {
    return new URL("http://localhost:3000");
  }
})();

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: "Vance Estates | Modern Architectural Luxury Real Estate",
    template: "%s | Vance Estates",
  },
  description:
    "Curated architectural residences, off-market estates, and private client brokerage across the United States, United Kingdom, and Europe.",
  openGraph: {
    type: "website",
    siteName: "Vance Estates",
    title: "Vance Estates | Modern Architectural Luxury Real Estate",
    description:
      "Curated architectural residences, off-market estates, and private client brokerage across the United States, United Kingdom, and Europe.",
    images: [{ url: "/images/hero-estate.jpg", width: 1600, height: 1000, alt: "Vance Estates architectural residence" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Vance Estates | Modern Architectural Luxury Real Estate",
    description:
      "Curated architectural residences, off-market estates, and private client brokerage across the US, UK, and Europe.",
    images: ["/images/hero-estate.jpg"],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const properties = await getAllProperties();

  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${inter.variable} scroll-smooth antialiased`}
    >
      <body className="min-h-screen flex flex-col bg-white text-[#0F172A] font-sans overflow-x-clip">
        <EstateProvider>
          <ScrollProgressBar />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <CompareBar properties={properties} />
          <ConsultationModal />
        </EstateProvider>
      </body>
    </html>
  );
}
