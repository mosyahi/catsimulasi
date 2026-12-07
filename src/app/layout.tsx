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

export const viewport: Viewport = {
  themeColor: "#1d4ed8",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://catsimulasi.vercel.app"),
  title: {
    default: "CATSimulasi — Simulasi CAT CPNS SKD Lengkap & Berulang",
    template: "%s | CATSimulasi",
  },
  description:
    "Simulasi CAT CPNS SKD (TWK, TIU, TKP) gratis sesuai standar BKN & KepmenPANRB terbaru. Dilengkapi timer 100 menit, pembahasan detail, mode remedial, dan latihan TIU tanpa batas.",
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "https://catsimulasi.vercel.app",
    siteName: "CATSimulasi",
    title: "CATSimulasi — Simulasi CAT CPNS SKD Gratis & Berulang",
    description:
      "Latihan 110 soal SKD CPNS (TWK, TIU, TKP) standar BKN tanpa wajib login, lengkap pembahasan, TIU tanpa batas, dan mode remedial.",
  },
  twitter: {
    card: "summary_large_image",
    title: "CATSimulasi — Simulasi CAT CPNS SKD Gratis",
    description:
      "Latihan 110 soal SKD CPNS standar BKN dengan timer 100 menit, pembahasan detail, dan TIU tanpa batas.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
