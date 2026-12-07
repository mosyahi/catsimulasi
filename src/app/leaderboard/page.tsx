import { Navbar } from "@/components/Navbar";
import { LeaderboardClient } from "@/features/analytics/components/LeaderboardClient";
import { listPublishedPackages } from "@/lib/exam-repository";

export default async function LeaderboardPage() {
  const packages = await listPublishedPackages();

  return (
    <>
      <Navbar />
      <LeaderboardClient packages={packages} />
    </>
  );
}
