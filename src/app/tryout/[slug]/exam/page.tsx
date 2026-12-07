import { Suspense } from "react";
import { ExamRoom } from "@/features/cat-engine/components/ExamRoom";

async function ExamRoomLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ExamRoom packageSlug={slug} />;
}

export default function TryoutExamPage(props: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-zinc-50 text-sm text-zinc-500 dark:bg-zinc-950">
          Menyiapkan ruang ujian CAT...
        </div>
      }
    >
      <ExamRoomLoader params={props.params} />
    </Suspense>
  );
}
