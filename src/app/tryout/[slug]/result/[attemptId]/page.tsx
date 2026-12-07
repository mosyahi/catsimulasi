import { Suspense } from "react";
import { ResultView } from "@/features/cat-engine/components/ResultView";

async function ResultLoader({
  params,
}: {
  params: Promise<{ slug: string; attemptId: string }>;
}) {
  const { slug, attemptId } = await params;
  return <ResultView packageSlug={slug} attemptId={attemptId} />;
}

export default function TryoutResultPage(props: {
  params: Promise<{ slug: string; attemptId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-zinc-50 text-sm text-zinc-500 dark:bg-zinc-950">
          Memuat rapor hasil ujian...
        </div>
      }
    >
      <ResultLoader params={props.params} />
    </Suspense>
  );
}
