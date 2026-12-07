import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { LeaderboardClient } from "@/features/analytics/components/LeaderboardClient";
import { listPublishedPackages } from "@/lib/exam-repository";

export const metadata: Metadata = {
  title: "Papan Peringkat Nasional",
  description:
    "Bandingkan skor SKD CPNS terbaik peserta berdasarkan kelulusan passing grade, skor total, dan durasi pengerjaan tercepat.",
};

export default async function LeaderboardPage() {
  const packages = await listPublishedPackages();

  return (
    <div className="flex min-h-screen flex-col bg-[#f8fafc]">
      <Navbar />
      <div className="flex-1">
        <LeaderboardClient packages={packages} />
      </div>
      <Footer />
    </div>
  );
}
