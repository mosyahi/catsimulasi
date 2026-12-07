import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE_URL = "https://catsimulasi.vercel.app";

export const viewport: Viewport = {
  themeColor: "#13315C",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "CATSimulasi",
  title: {
    default: "CATSimulasi — Simulasi CAT CPNS SKD Lengkap, Ringan & Gratis",
    template: "%s | CATSimulasi",
  },
  description:
    "Simulasi CAT CPNS SKD (TWK, TIU, TKP) gratis sesuai standar BKN & KepmenPANRB terbaru. 110 soal dalam 100 menit, langsung kerjakan tanpa wajib login, pembahasan detail, mode remedial, dan TIU numerik tanpa batas.",
  keywords: [
    "simulasi CAT CPNS",
    "tryout CPNS gratis",
    "latihan soal SKD CPNS",
    "CAT BKN online",
    "soal TWK TIU TKP",
    "passing grade CPNS",
    "latihan TIU numerik",
    "CATSimulasi",
  ],
  authors: [{ name: "CATSimulasi" }],
  creator: "CATSimulasi",
  publisher: "CATSimulasi",
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icon.png", type: "image/png", sizes: "64x64" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
    ],
    shortcut: [{ url: "/favicon.ico" }],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: SITE_URL,
    siteName: "CATSimulasi",
    title: "CATSimulasi — Simulasi CAT CPNS SKD Gratis & Bisa Diulang",
    description:
      "Latihan 110 soal SKD CPNS (TWK, TIU, TKP) standar BKN tanpa wajib login. Timer 100 menit, pembahasan lengkap, TIU tanpa batas, dan mode remedial.",
  },
  twitter: {
    card: "summary_large_image",
    title: "CATSimulasi — Simulasi CAT CPNS SKD Gratis Standar BKN",
    description:
      "Latihan 110 soal SKD CPNS (TWK, TIU, TKP) dengan timer 100 menit, pembahasan detail, mode remedial, dan TIU numerik tanpa batas.",
  },
  category: "education",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "CATSimulasi",
  url: SITE_URL,
  applicationCategory: "EducationalApplication",
  operatingSystem: "Web",
  inLanguage: "id-ID",
  isAccessibleForFree: true,
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "IDR",
  },
  description:
    "Platform simulasi CAT CPNS SKD (TWK, TIU, TKP) gratis standar BKN dengan 110 soal, timer 100 menit, pembahasan lengkap, mode remedial, dan latihan TIU tanpa batas.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
