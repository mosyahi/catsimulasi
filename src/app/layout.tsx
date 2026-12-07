import type { Metadata } from "next";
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

export const metadata: Metadata = {
  title: {
    default: "CATSimulasi — Simulasi CAT CPNS SKD Lengkap & Berulang",
    template: "%s | CATSimulasi",
  },
  description:
    "Simulasi CAT CPNS SKD (TWK, TIU, TKP) gratis sesuai standar BKN & KepmenPANRB terbaru. Dilengkapi timer 100 menit, pembahasan detail, mode remedial, dan latihan TIU tanpa batas.",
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
