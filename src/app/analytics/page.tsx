import { Navbar } from "@/components/Navbar";
import { AnalyticsClient } from "@/features/analytics/components/AnalyticsClient";

export default function AnalyticsPage() {
  return (
    <>
      <Navbar />
      <AnalyticsClient />
    </>
  );
}
