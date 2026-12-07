import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { TiuUnlimitedClient } from "@/features/tiu-generator/components/TiuUnlimitedClient";

export const metadata: Metadata = {
  title: "TIU Numerik Tanpa Batas",
  description:
    "Latihan soal TIU CPNS (deret angka, persen, aljabar, soal cerita) yang di-generate otomatis dengan angka baru setiap sesi.",
};

export default function TiuUnlimitedPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f8fafc]">
      <Navbar />
      <div className="flex-1">
        <TiuUnlimitedClient />
      </div>
      <Footer />
    </div>
  );
}
