"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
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
        setMessage({ type: "success", text: "Berhasil masuk." });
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
          text: "Pendaftaran berhasil. Cek email untuk verifikasi jika diminta.",
        });
        await refreshProfile();
      }
    } catch (err) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal memproses login.",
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
      setMessage({ type: "success", text: "Profil disimpan." });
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
    setMessage({ type: "success", text: "Berhasil keluar." });
    await refreshProfile();
  }

  const unsyncedLocalCount = hydrated
    ? completedAttempts.filter((a) => !a.savedToCloud).length
    : 0;

  return (
    <main className="px-4 py-6 text-slate-900 sm:py-8">
      <div className="mx-auto max-w-md space-y-5">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#13315C]">
            Akun
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Login bersifat opsional untuk sinkronisasi riwayat dan papan
            peringkat.
          </p>
        </div>

        {loadingProfile ? (
          <div className="flex items-center justify-center rounded-lg border border-slate-200 bg-white p-8 text-sm text-slate-500">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Memuat...
          </div>
        ) : !supabaseEnabled || !sessionState?.configured ? (
          <section className="space-y-4 rounded-lg border border-slate-200 bg-white p-5 text-sm">
            <div className="font-semibold text-slate-900">
              Mode Lokal Sedang Aktif
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              Seluruh tryout, TIU tanpa batas, remedial, dan analitik sudah bisa
              digunakan langsung tanpa login. Riwayat tersimpan di browser ini.
            </p>
            <div className="rounded-md bg-slate-50 p-3 text-xs text-slate-600">
              <div className="font-semibold text-slate-800">
                Aktivasi Supabase (Admin):
              </div>
              <p className="mt-1">
                Jalankan{" "}
                <code>supabase/migrations/0001_initial_schema.sql</code> dan isi{" "}
                <code>NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
                <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, serta{" "}
                <code>SUPABASE_SERVICE_ROLE_KEY</code> di Vercel.
              </p>
            </div>
            <div className="flex gap-2">
              <Link
                href="/tryout/skd-paket-1"
                className="rounded-lg bg-[#13315C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0D2445]"
              >
                Mulai Tryout
              </Link>
              <Link
                href="/analytics"
                className="rounded-md border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Lihat Analitik
              </Link>
            </div>
          </section>
        ) : sessionState.user ? (
          <section className="space-y-5 rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <div className="font-bold text-slate-900">
                  {sessionState.profile?.display_name ?? "Pejuang ASN"}
                </div>
                <div className="text-xs text-slate-500">
                  {sessionState.user.email}
                </div>
              </div>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Keluar
              </button>
            </div>

            {unsyncedLocalCount > 0 && (
              <div className="flex items-center justify-between gap-3 rounded-lg border border-[#1B9A8B]/30 bg-[#1B9A8B]/8 p-3 text-xs">
                <span className="text-slate-800">
                  {unsyncedLocalCount} riwayat lokal belum diunggah.
                </span>
                <button
                  type="button"
                  disabled={syncing}
                  onClick={() => void handleSyncGuestHistory()}
                  className="shrink-0 rounded-md bg-[#13315C] px-3 py-1.5 font-semibold text-white hover:bg-[#0D2445] disabled:opacity-60"
                >
                  {syncing ? "Menyinkronkan..." : "Sinkronkan"}
                </button>
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Nama Tampilan
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={50}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-700"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Target Formasi (Opsional)
                </label>
                <input
                  type="text"
                  maxLength={100}
                  value={targetFormation}
                  onChange={(e) => setTargetFormation(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-700"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-md bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
              >
                Simpan Profil
              </button>
            </form>

            {message && (
              <p
                className={cn(
                  "text-xs font-medium",
                  message.type === "success"
                    ? "text-emerald-700"
                    : "text-red-600"
                )}
              >
                {message.text}
              </p>
            )}
          </section>
        ) : (
          <section className="space-y-4 rounded-lg border border-slate-200 bg-white p-5">
            <div className="grid grid-cols-2 gap-1 rounded-md border border-slate-200 bg-slate-50 p-1 text-xs">
              <button
                type="button"
                onClick={() => setAuthMode("login")}
                className={cn(
                  "rounded py-1.5 font-semibold",
                  authMode === "login"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-500"
                )}
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => setAuthMode("register")}
                className={cn(
                  "rounded py-1.5 font-semibold",
                  authMode === "register"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-500"
                )}
              >
                Daftar
              </button>
            </div>

            <form onSubmit={handleEmailAuth} className="space-y-3">
              {authMode === "register" && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Nama
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-700"
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-700"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Kata Sandi
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-700"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-[#13315C] py-2.5 text-sm font-semibold text-white hover:bg-[#0D2445] disabled:opacity-60"
              >
                {authMode === "login" ? "Masuk" : "Daftar"}
              </button>
            </form>

            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleGoogleLogin()}
              className="w-full rounded-md border border-slate-300 bg-white py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Masuk dengan Google
            </button>

            {message && (
              <p
                className={cn(
                  "text-xs font-medium",
                  message.type === "success"
                    ? "text-emerald-700"
                    : "text-red-600"
                )}
              >
                {message.text}
              </p>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
