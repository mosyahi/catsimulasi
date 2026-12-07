"use client";

import { useState } from "react";

interface ReportQuestionInlineProps {
  questionId: string;
}

const REASONS = [
  "Typo / ejaan",
  "Kunci jawaban kurang tepat",
  "Regulasi / aturan berubah",
  "Lainnya",
] as const;

export function ReportQuestionInline({
  questionId,
}: ReportQuestionInlineProps) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<(typeof REASONS)[number]>(REASONS[0]);
  const [detail, setDetail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId, reason, detail }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) throw new Error(data.error ?? "Gagal mengirim laporan.");
      setFeedback(data.message ?? "Laporan terkirim.");
      setDetail("");
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : "Gagal mengirim laporan."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (!open) {
    return (
      <div className="mt-2 flex justify-end">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="text-[11px] font-medium text-slate-500 hover:text-slate-800 hover:underline"
        >
          Laporkan kesalahan soal
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-3 space-y-2.5 rounded-md border border-slate-200 bg-slate-50 p-3 text-xs"
    >
      <div className="flex items-center justify-between">
        <span className="font-semibold text-slate-800">Laporkan Soal</span>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-slate-500 hover:text-slate-900"
        >
          Tutup
        </button>
      </div>

      {feedback ? (
        <p className="font-medium text-emerald-700">{feedback}</p>
      ) : (
        <>
          <div className="grid gap-2 sm:grid-cols-2">
            <select
              value={reason}
              onChange={(e) =>
                setReason(e.target.value as (typeof REASONS)[number])
              }
              className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-blue-700"
            >
              {REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <input
              type="text"
              maxLength={500}
              placeholder="Catatan singkat (opsional)"
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-blue-700"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="rounded bg-slate-900 px-3 py-1.5 font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {submitting ? "Mengirim..." : "Kirim Laporan"}
            </button>
          </div>
        </>
      )}
    </form>
  );
}
