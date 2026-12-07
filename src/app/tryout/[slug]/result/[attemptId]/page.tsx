import { Suspense } from "react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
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
    <div className="flex min-h-screen flex-col bg-[#f8fafc]">
      <Navbar />
      <div className="flex-1">
        <Suspense
          fallback={
            <div className="flex min-h-[60vh] items-center justify-center text-sm text-slate-500">
              Memuat rapor hasil ujian...
            </div>
          }
        >
          <ResultLoader params={props.params} />
        </Suspense>
      </div>
      <Footer />
    </div>
  );
}
