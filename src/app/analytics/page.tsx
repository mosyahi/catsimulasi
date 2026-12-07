import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { AnalyticsClient } from "@/features/analytics/components/AnalyticsClient";

export const metadata: Metadata = {
  title: "Analitik Perkembangan Skor",
  description:
    "Pantau grafik tren skor SKD CPNS, persentase kelulusan passing grade, dan topik prioritas yang perlu ditingkatkan.",
};

export default function AnalyticsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f8fafc]">
      <Navbar />
      <div className="flex-1">
        <AnalyticsClient />
      </div>
      <Footer />
    </div>
  );
}
