import { SKD_STANDARD, EXAM_TRACK_RULES } from "@/config/exam-rules";

export default function Home() {
  const umum = EXAM_TRACK_RULES.umum;

  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-zinc-50 px-6 py-20 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <div className="w-full max-w-2xl space-y-8">
        <div className="space-y-4 text-center">
          <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
            Fase 0 — Pondasi Sistem Siap
          </span>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            CATSimulasi
          </h1>
          <p className="mx-auto max-w-xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
            Simulasi CAT CPNS SKD lengkap, terbaru, dan bisa diulang terus
            menerus — dirancang tahan lonjakan trafik di Vercel + Supabase.
          </p>
        </div>

        <section className="grid gap-4 sm:grid-cols-3">
          {(["TWK", "TIU", "TKP"] as const).map((code) => {
            const sub = SKD_STANDARD.subtests[code];
            const minScore =
              code === "TWK"
                ? umum.minTwk
                : code === "TIU"
                  ? umum.minTiu
                  : umum.minTkp;

            return (
              <div
                key={code}
                className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="text-xs font-semibold tracking-wider text-zinc-500 uppercase">
                  {sub.code}
                </div>
                <div className="mt-1 text-sm font-medium text-zinc-800 dark:text-zinc-200">
                  {sub.name}
                </div>
                <div className="mt-4 flex items-baseline justify-between text-sm">
                  <span className="text-zinc-500">{sub.questionCount} soal</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    PG ≥ {minScore}
                  </span>
                </div>
              </div>
            );
          })}
        </section>

        <div className="rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
          <div className="flex flex-wrap items-center justify-between gap-2 font-medium text-zinc-900 dark:text-zinc-100">
            <span>Format Resmi SKD BKN</span>
            <span>
              {SKD_STANDARD.totalQuestions} Soal · {umum.durationMinutes} Menit
              · Skor Maks {SKD_STANDARD.maxScore}
            </span>
          </div>
          <p className="mt-2 text-xs text-zinc-500">
            {SKD_STANDARD.regulationRef}. Siap dilanjutkan ke Fase 1 (Mesin CAT
            110 nomor, bank soal awal, dan penilaian server-side).
          </p>
        </div>
      </div>
    </main>
  );
}
