import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { BriefingClient } from "@/features/cat-engine/components/BriefingClient";
import { getPackageSummaryBySlug } from "@/lib/exam-repository";

async function BriefingLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pkg = await getPackageSummaryBySlug(slug);

  if (!pkg) {
    notFound();
  }

  return <BriefingClient pkg={pkg} />;
}

export default function TryoutBriefingPage(props: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#f8fafc]">
      <Navbar />
      <div className="flex-1">
        <Suspense
          fallback={
            <div className="flex min-h-[60vh] items-center justify-center text-sm text-slate-500">
              Memuat briefing paket tryout...
            </div>
          }
        >
          <BriefingLoader params={props.params} />
        </Suspense>
      </div>
      <Footer />
    </div>
  );
}
