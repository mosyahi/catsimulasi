import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { RemedialClient } from "@/features/remedial/components/RemedialClient";

export const metadata: Metadata = {
  title: "Mode Remedial Soal Salah",
  description:
    "Latih ulang khusus soal SKD CPNS yang sebelumnya salah atau skor TKP belum maksimal hingga berstatus tuntas.",
};

export default function RemedialPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f8fafc]">
      <Navbar />
      <div className="flex-1">
        <RemedialClient />
      </div>
      <Footer />
    </div>
  );
}
