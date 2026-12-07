"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  CloudUpload,
  Loader2,
  LogIn,
  LogOut,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { useCatExamStore, useIsHydrated } from "@/features/cat-engine/store";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { isPublicSupabaseConfigured } from "../auth-status";

interface ProfileResponse {
  configured: boolean;
  user: { id: string; email: string | null } | null;
  profile: {
    id: string;
    display_name: string;
    target_formation: string | null;
    role: string;
  } | null;
}

export function AuthClient() {
  const hydrated = useIsHydrated();
  const completedAttempts = useCatExamStore((s) => s.completedAttempts);

  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [targetFormation, setTargetFormation] = useState("");

  const [sessionState, setSessionState] = useState<ProfileResponse | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const supabaseEnabled = isPublicSupabaseConfigured();

  async function refreshProfile() {
    setLoadingProfile(true);
    try {
      const res = await fetch("/api/profile");
      const data = (await res.json()) as ProfileResponse;
      setSessionState(data);
      if (data.profile) {
        setDisplayName(data.profile.display_name ?? "");
        setTargetFormation(data.profile.target_formation ?? "");
      }
    } catch {
      setSessionState({ configured: false, user: null, profile: null });
    } finally {
      setLoadingProfile(false);
    }
  }

  useEffect(() => {
    let active = true;
    async function initialLoad() {
      try {
        const res = await fetch("/api/profile");
        const data = (await res.json()) as ProfileResponse;
        if (!active) return;
        setSessionState(data);
        if (data.profile) {
          setDisplayName(data.profile.display_name ?? "");
          setTargetFormation(data.profile.target_formation ?? "");
        }
      } catch {
        if (active) {
          setSessionState({ configured: false, user: null, profile: null });
        }
      } finally {
        if (active) {
          setLoadingProfile(false);
        }
      }
    }
    void initialLoad();
    return () => {
      active = false;
    };
  }, []);

  async function handleEmailAuth(e: React.FormEvent) {
    e.preventDefault();
    if (!supabaseEnabled) return;
    setSubmitting(true);
    setMessage(null);

    try {
      const supabase = createSupabaseBrowserClient();
      if (authMode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        setMessage({ type: "success", text: "Berhasil masuk ke akun kamu!" });
        await refreshProfile();
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: displayName.trim() || "Pejuang ASN" },
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (error) throw error;
        setMessage({
          type: "success",
          text: "Pendaftaran berhasil! Cek inbox email untuk verifikasi (atau langsung login jika auto-confirm aktif).",
        });
        await refreshProfile();
      }
    } catch (err) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal memproses autentikasi.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleLogin() {
    if (!supabaseEnabled) return;
    setSubmitting(true);
    setMessage(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) throw error;
    } catch (err) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal masuk dengan Google.",
      });
      setSubmitting(false);
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName,
          targetFormation: targetFormation || null,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Gagal memperbarui profil.");
      setMessage({ type: "success", text: "Profil berhasil diperbarui!" });
      await refreshProfile();
    } catch (err) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal menyimpan profil.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSyncGuestHistory() {
    const unsynced = completedAttempts.filter((a) => !a.savedToCloud);
    if (unsynced.length === 0) return;

    setSyncing(true);
    setMessage(null);
    try {
      const res = await fetch("/api/attempts/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attempts: unsynced.map((a) => ({
            packageSlug: a.packageSlug,
            track: a.report.track,
            scoreTwk: a.report.scoreTwk,
            scoreTiu: a.report.scoreTiu,
            scoreTkp: a.report.scoreTkp,
            totalScore: a.report.totalScore,
            isPassed: a.report.isPassed,
            durationSeconds: a.durationSeconds,
            submittedAt: a.submittedAt,
          })),
        }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) throw new Error(data.error ?? "Gagal menyinkronkan riwayat.");
      setMessage({
        type: "success",
        text: data.message ?? "Sinkronisasi selesai.",
      });
    } catch (err) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Sinkronisasi gagal.",
      });
    } finally {
      setSyncing(false);
    }
  }

  async function handleLogout() {
    if (!supabaseEnabled) return;
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    setMessage({ type: "success", text: "Berhasil keluar dari akun." });
    await refreshProfile();
  }

  const unsyncedLocalCount = hydrated
    ? completedAttempts.filter((a) => !a.savedToCloud).length
    : 0;

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-10 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto max-w-xl space-y-6">
        <div className="space-y-2 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Akun Opsional &amp; Cloud Sync
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Akun Pejuang ASN
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Login bersifat opsional — gunakan untuk menyimpan progres lintas
            perangkat dan masuk ke <strong>Leaderboard Nasional</strong>.
          </p>
        </div>

        {loadingProfile ? (
          <div className="flex items-center justify-center rounded-3xl border border-zinc-200 bg-white p-12 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
            <Loader2 className="mr-2 h-4 w-4 animate-spin text-emerald-600" />
            Memeriksa status sesi...
          </div>
        ) : !supabaseEnabled || !sessionState?.configured ? (
          <section className="space-y-4 rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900 dark:bg-emerald-950/40">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              <div className="text-sm">
                <div className="font-bold text-emerald-900 dark:text-emerald-200">
                  Mode Tamu Aktif &amp; 100% Berfungsi Penuh
                </div>
                <p className="mt-1 text-xs leading-relaxed text-emerald-800 dark:text-emerald-300">
                  Seluruh fitur tryout 110 soal, TIU Tanpa Batas, Mode Remedial,
                  dan Dashboard Analitik sudah berjalan penuh menggunakan
                  penyimpanan lokal perangkatmu.
                </p>
              </div>
            </div>

            <div className="space-y-2 text-xs text-zinc-600 dark:text-zinc-400">
              <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                Untuk mengaktifkan Login &amp; Leaderboard Cloud (Admin):
              </p>
              <ol className="list-decimal space-y-1 pl-4">
                <li>
                  Jalankan migrasi{" "}
                  <code className="rounded bg-zinc-100 px-1 py-0.5 dark:bg-zinc-800">
                    supabase/migrations/0001_initial_schema.sql
                  </code>{" "}
                  di Supabase SQL Editor.
                </li>
                <li>
                  Tambahkan{" "}
                  <code className="rounded bg-zinc-100 px-1 py-0.5 dark:bg-zinc-800">
                    NEXT_PUBLIC_SUPABASE_URL
                  </code>
                  ,{" "}
                  <code className="rounded bg-zinc-100 px-1 py-0.5 dark:bg-zinc-800">
                    NEXT_PUBLIC_SUPABASE_ANON_KEY
                  </code>
                  , dan{" "}
                  <code className="rounded bg-zinc-100 px-1 py-0.5 dark:bg-zinc-800">
                    SUPABASE_SERVICE_ROLE_KEY
                  </code>{" "}
                  di Vercel Environment Variables.
                </li>
              </ol>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/analytics"
                className="rounded-xl bg-zinc-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900"
              >
                Buka Analitik Lokal
              </Link>
              <Link
                href="/tryout/skd-paket-1"
                className="rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
              >
                Mulai Tryout Sekarang
              </Link>
            </div>
          </section>
        ) : sessionState.user ? (
          <section className="space-y-6 rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center justify-between gap-3 border-b border-zinc-100 pb-4 dark:border-zinc-800">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                  <UserCheck className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-bold">
                    {sessionState.profile?.display_name ?? "Pejuang ASN"}
                  </div>
                  <div className="text-xs text-zinc-500">
                    {sessionState.user.email}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => void handleLogout()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300"
              >
                <LogOut className="h-3.5 w-3.5" />
                Keluar
              </button>
            </div>

            {unsyncedLocalCount > 0 && (
              <div className="flex flex-col justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 sm:flex-row sm:items-center dark:border-emerald-900 dark:bg-emerald-950/40">
                <div className="text-xs">
                  <div className="font-bold text-emerald-900 dark:text-emerald-200">
                    {unsyncedLocalCount} riwayat lokal siap disinkronkan
                  </div>
                  <p className="text-emerald-800 dark:text-emerald-300">
                    Pindahkan skor mode tamu ke akun cloud &amp; Leaderboard.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={syncing}
                  onClick={() => void handleSyncGuestHistory()}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  {syncing ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <CloudUpload className="h-3.5 w-3.5" />
                  )}
                  Sinkronkan
                </button>
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold text-zinc-700 dark:text-zinc-300">
                  Nama Tampilan (Leaderboard)
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={50}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-950"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-zinc-700 dark:text-zinc-300">
                  Target Instansi / Formasi (Opsional)
                </label>
                <input
                  type="text"
                  maxLength={100}
                  placeholder="Contoh: Analis Kebijakan Kemenkeu"
                  value={targetFormation}
                  onChange={(e) => setTargetFormation(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-950"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Simpan Profil
              </button>
            </form>

            {message && (
              <div
                className={cn(
                  "rounded-xl p-3 text-xs font-medium",
                  message.type === "success"
                    ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                    : "bg-rose-50 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300"
                )}
              >
                {message.text}
              </div>
            )}
          </section>
        ) : (
          <section className="space-y-5 rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-zinc-100 p-1 dark:bg-zinc-950">
              <button
                type="button"
                onClick={() => setAuthMode("login")}
                className={cn(
                  "rounded-lg py-2 text-xs font-bold transition",
                  authMode === "login"
                    ? "bg-white text-zinc-900 shadow-2xs dark:bg-zinc-800 dark:text-zinc-100"
                    : "text-zinc-500"
                )}
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => setAuthMode("register")}
                className={cn(
                  "rounded-lg py-2 text-xs font-bold transition",
                  authMode === "register"
                    ? "bg-white text-zinc-900 shadow-2xs dark:bg-zinc-800 dark:text-zinc-100"
                    : "text-zinc-500"
                )}
              >
                Daftar Baru
              </button>
            </div>

            <form onSubmit={handleEmailAuth} className="space-y-4">
              {authMode === "register" && (
                <div>
                  <label className="mb-1 block text-xs font-bold">
                    Nama Tampilan
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    placeholder="Contoh: Budi Pejuang NIP"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-950"
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-bold">Email</label>
                <input
                  type="email"
                  required
                  placeholder="nama@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-950"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold">
                  Kata Sandi
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Minimal 6 karakter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-950"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <LogIn className="h-4 w-4" />
                )}
                {authMode === "login" ? "Masuk dengan Email" : "Daftar Akun"}
              </button>
            </form>

            <div className="relative text-center text-xs text-zinc-400">
              <span className="bg-white px-2 dark:bg-zinc-900">atau</span>
            </div>

            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleGoogleLogin()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            >
              Lanjutkan dengan Google
            </button>

            {message && (
              <div
                className={cn(
                  "rounded-xl p-3 text-xs font-medium",
                  message.type === "success"
                    ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                    : "bg-rose-50 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300"
                )}
              >
                {message.text}
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
