"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { formatDateId } from "@/features/cat-engine/format";
import { cn } from "@/lib/utils";
import {
  BulkPackageImportSchema,
  SAMPLE_IMPORT_TEMPLATE,
  type BulkPackageImport,
} from "../schemas";

interface AdminReportRow {
  id: string;
  question_id: string;
  reason: string;
  detail: string;
  status: "open" | "reviewed" | "resolved" | "dismissed";
  created_at: string;
  questions: {
    subtest: string;
    topic: string;
    stem: string;
  } | null;
}

export function AdminClient() {
  const [tab, setTab] = useState<"import" | "reports">("import");
  const [jsonText, setJsonText] = useState("");
  const [importing, setImporting] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [reports, setReports] = useState<AdminReportRow[]>([]);
  const [loadingReports, setLoadingReports] = useState(false);
  const [reportsError, setReportsError] = useState<string | null>(null);

  const parsedPreview = useMemo<{
    valid: true;
    data: BulkPackageImport;
    counts: { TWK: number; TIU: number; TKP: number };
  } | { valid: false; error: string } | null>(() => {
    const trimmed = jsonText.trim();
    if (!trimmed) return null;
    try {
      const parsedJson: unknown = JSON.parse(trimmed);
      const checked = BulkPackageImportSchema.safeParse(parsedJson);
      if (!checked.success) {
        const firstIssue = checked.error.issues[0];
        return {
          valid: false,
          error: `${firstIssue.path.join(".") || "root"}: ${firstIssue.message}`,
        };
      }
      const counts = { TWK: 0, TIU: 0, TKP: 0 };
      for (const q of checked.data.questions) {
        counts[q.subtest] += 1;
      }
      return { valid: true, data: checked.data, counts };
    } catch {
      return { valid: false, error: "Format JSON belum valid." };
    }
  }, [jsonText]);

  async function loadReports() {
    setLoadingReports(true);
    setReportsError(null);
    try {
      const res = await fetch("/api/admin/reports");
      const data = (await res.json()) as {
        reports?: AdminReportRow[];
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error ?? "Gagal memuat laporan.");
      }
      setReports(data.reports ?? []);
    } catch (err) {
      setReportsError(
        err instanceof Error ? err.message : "Gagal memuat laporan."
      );
    } finally {
      setLoadingReports(false);
    }
  }

  function handleLoadSample() {
    setJsonText(JSON.stringify(SAMPLE_IMPORT_TEMPLATE, null, 2));
    setStatusMsg(null);
  }

  function handleDownloadSample() {
    const blob = new Blob(
      [JSON.stringify(SAMPLE_IMPORT_TEMPLATE, null, 2)],
      { type: "application/json" }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "template-paket-cpns.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setJsonText(reader.result);
      }
    };
    reader.readAsText(file);
  }

  async function handleImport() {
    if (!parsedPreview || !parsedPreview.valid) return;
    setImporting(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/admin/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsedPreview.data),
      });
      const data = (await res.json()) as {
        importedQuestions?: number;
        packageSlug?: string;
        error?: string;
      };
      if (!res.ok) throw new Error(data.error ?? "Import gagal.");
      setStatusMsg({
        type: "success",
        text: `Berhasil mengimpor ${data.importedQuestions} soal ke paket "${data.packageSlug}".`,
      });
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err instanceof Error ? err.message : "Import gagal.",
      });
    } finally {
      setImporting(false);
    }
  }

  async function handleSeedDefault() {
    setSeeding(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/admin/seed-default", { method: "POST" });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) throw new Error(data.error ?? "Seed gagal.");
      setStatusMsg({
        type: "success",
        text: data.message ?? "Seed paket bawaan selesai.",
      });
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err instanceof Error ? err.message : "Seed gagal.",
      });
    } finally {
      setSeeding(false);
    }
  }

  async function handleUpdateReportStatus(
    id: string,
    status: "resolved" | "dismissed"
  ) {
    const res = await fetch("/api/admin/reports", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setReports((prev) =>
        prev.map((row) => (row.id === id ? { ...row, status } : row))
      );
    }
  }

  return (
    <main className="min-h-screen bg-[#f8fafc] px-4 py-8 text-slate-900">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Admin Bank Soal
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Import paket soal JSON ke Supabase atau kelola laporan perbaikan
              soal dari peserta.
            </p>
          </div>
          <Link
            href="/auth"
            className="rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Status Akun Admin
          </Link>
        </div>

        {/* Tabs */}
        <div className="flex gap-1.5 border-b border-slate-200">
          <button
            type="button"
            onClick={() => setTab("import")}
            className={cn(
              "border-b-2 px-4 py-2 text-sm font-medium",
              tab === "import"
                ? "border-blue-700 text-blue-700"
                : "border-transparent text-slate-600 hover:text-slate-900"
            )}
          >
            Import Soal JSON
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("reports");
              void loadReports();
            }}
            className={cn(
              "border-b-2 px-4 py-2 text-sm font-medium",
              tab === "reports"
                ? "border-blue-700 text-blue-700"
                : "border-transparent text-slate-600 hover:text-slate-900"
            )}
          >
            Laporan Soal Masuk
          </button>
        </div>

        {tab === "import" ? (
          <section className="space-y-4 rounded-lg border border-slate-200 bg-white p-5">
            {/* Quick Seed Bawaan */}
            <div className="flex flex-col justify-between gap-3 rounded-md border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center">
              <div className="text-xs">
                <div className="font-bold text-slate-900">
                  Seed Paket Bawaan (110 Soal SKD + Drill)
                </div>
                <p className="mt-0.5 text-slate-600">
                  Masukkan seluruh paket bawaan aplikasi ke database Supabase
                  dalam 1 klik.
                </p>
              </div>
              <button
                type="button"
                disabled={seeding}
                onClick={() => void handleSeedDefault()}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
              >
                {seeding && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {seeding ? "Memproses..." : "Seed ke Supabase"}
              </button>
            </div>

            {/* Toolbar JSON */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <label className="cursor-pointer rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
                  Pilih File .json
                  <input
                    type="file"
                    accept="application/json,.json"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={handleLoadSample}
                  className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Isi Contoh JSON
                </button>
                <button
                  type="button"
                  onClick={handleDownloadSample}
                  className="text-xs font-medium text-blue-700 hover:underline"
                >
                  Unduh Template
                </button>
              </div>
            </div>

            <textarea
              rows={12}
              placeholder='Tempel JSON paket soal di sini atau klik "Isi Contoh JSON"...'
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              className="w-full rounded-md border border-slate-300 bg-white p-3 font-mono text-xs outline-none focus:border-blue-700"
            />

            {parsedPreview && (
              <div
                className={cn(
                  "rounded-md border p-3 text-xs",
                  parsedPreview.valid
                    ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                    : "border-red-200 bg-red-50 text-red-700"
                )}
              >
                {parsedPreview.valid ? (
                  <div>
                    <strong>Valid:</strong> {parsedPreview.data.title} (
                    <code>{parsedPreview.data.slug}</code>) · Total{" "}
                    <strong>{parsedPreview.data.questions.length} soal</strong>{" "}
                    (TWK {parsedPreview.counts.TWK}, TIU{" "}
                    {parsedPreview.counts.TIU}, TKP {parsedPreview.counts.TKP})
                  </div>
                ) : (
                  <div>
                    <strong>Error Validasi:</strong> {parsedPreview.error}
                  </div>
                )}
              </div>
            )}

            {statusMsg && (
              <div
                className={cn(
                  "rounded-md border p-3 text-xs font-medium",
                  statusMsg.type === "success"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-red-200 bg-red-50 text-red-700"
                )}
              >
                {statusMsg.text}
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                disabled={!parsedPreview?.valid || importing}
                onClick={() => void handleImport()}
                className="inline-flex items-center gap-1.5 rounded-md bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
              >
                {importing && <Loader2 className="h-4 w-4 animate-spin" />}
                {importing ? "Mengimpor..." : "Import Paket ke Supabase"}
              </button>
            </div>
          </section>
        ) : (
          <section className="rounded-lg border border-slate-200 bg-white p-5">
            {loadingReports ? (
              <div className="flex items-center justify-center p-8 text-sm text-slate-500">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Memuat laporan...
              </div>
            ) : reportsError ? (
              <div className="rounded-md border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700">
                {reportsError}
              </div>
            ) : reports.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">
                Belum ada laporan kesalahan soal.
              </p>
            ) : (
              <div className="divide-y divide-slate-200">
                {reports.map((rep) => (
                  <div
                    key={rep.id}
                    className="flex flex-col justify-between gap-3 py-3 text-sm sm:flex-row sm:items-start"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-bold text-slate-900">
                          {rep.reason}
                        </span>
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600">
                          {rep.status}
                        </span>
                        <span className="text-slate-400">
                          {formatDateId(rep.created_at)}
                        </span>
                      </div>
                      {rep.detail && (
                        <p className="text-xs text-slate-700">{rep.detail}</p>
                      )}
                      {rep.questions && (
                        <p className="line-clamp-2 text-xs text-slate-500">
                          [{rep.questions.subtest} · {rep.questions.topic}]{" "}
                          {rep.questions.stem}
                        </p>
                      )}
                    </div>

                    {rep.status === "open" && (
                      <div className="flex shrink-0 gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            void handleUpdateReportStatus(rep.id, "resolved")
                          }
                          className="rounded border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                        >
                          Selesai
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void handleUpdateReportStatus(rep.id, "dismissed")
                          }
                          className="rounded border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                        >
                          Abaikan
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
