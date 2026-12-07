import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { HelpCenterClient } from "@/components/HelpCenterClient";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Pusat Bantuan, FAQ & Masukan",
  description:
    "Panduan lengkap simulasi CAT CPNS SKD, pertanyaan umum (FAQ), keamanan data, serta kanal kritik, saran, dan laporan bug CATSimulasi via GitHub Issues.",
};

export default function HelpCenterPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f8fafc] text-slate-900">
      <Navbar />
      <HelpCenterClient />
      <Footer />
    </div>
  );
}
