import { Suspense } from "react";
import { notFound } from "next/navigation";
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
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-zinc-50 text-sm text-zinc-500 dark:bg-zinc-950">
          Memuat briefing paket tryout...
        </div>
      }
    >
      <BriefingLoader params={props.params} />
    </Suspense>
  );
}
