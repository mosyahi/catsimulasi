"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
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
  providers?: {
    email: boolean;
    google: boolean;
    emailAutoconfirm: boolean;
  };
}

function translateAuthError(rawMessage: string): string {
  const msg = rawMessage.toLowerCase();
  if (msg.includes("invalid login credentials")) {
    return "Email atau kata sandi salah. Pastikan Anda sudah mendaftar terlebih dahulu.";
  }
  if (msg.includes("email not confirmed")) {
    return "Email belum diverifikasi. Silakan buka kotak masuk / folder spam email Anda dan klik tautan verifikasi.";
  }
  if (msg.includes("user already registered")) {
    return "Email ini sudah terdaftar. Silakan pindah ke tab Masuk.";
  }
  if (msg.includes("provider is not enabled")) {
    return "Login Google belum diaktifkan pada server Supabase. Gunakan Email & Kata Sandi terlebih dahulu.";
  }
  if (msg.includes("rate limit") || msg.includes("too many requests")) {
    return "Terlalu banyak percobaan dalam waktu singkat. Tunggu beberapa menit lalu coba lagi.";
  }
  if (msg.includes("email address") && msg.includes("invalid")) {
    return "Format alamat email tidak valid. Gunakan email aktif (mis. Gmail/Yahoo/instansi).";
  }
  if (msg.includes("password should be at least")) {
    return "Kata sandi minimal 6 karakter.";
  }
  if (msg.includes("database error saving new user")) {
    return "Gagal membuat profil akun di server. Silakan coba lagi sebentar.";
  }
  return rawMessage;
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
  const [resendingEmail, setResendingEmail] = useState(false);
  const [pendingConfirmEmail, setPendingConfirmEmail] = useState<string | null>(
    null
  );
  const [syncing, setSyncing] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const supabaseEnabled = isPublicSupabaseConfigured();
  const googleEnabled = Boolean(sessionState?.providers?.google);

  async function refreshProfile() {
    setLoadingProfile(true);
    try {
      const res = await fetch("/api/profile", { cache: "no-store" });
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
        const res = await fetch("/api/profile", { cache: "no-store" });
        const data = (await res.json()) as ProfileResponse;
        if (!active) return;
        setSessionState(data);
        if (data.profile) {
          setDisplayName(data.profile.display_name ?? "");
          setTargetFormation(data.profile.target_formation ?? "");
        }

        if (typeof window !== "undefined") {
          const params = new URLSearchParams(window.location.search);
          if (params.get("error") === "auth_callback_failed") {
            setMessage({
              type: "error",
              text: "Tautan verifikasi/login gagal diproses atau sudah kedaluwarsa. Silakan coba masuk kembali.",
            });
          }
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
    setPendingConfirmEmail(null);

    const trimmedEmail = email.trim();

    try {
      const supabase = createSupabaseBrowserClient();
      if (authMode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });
        if (error) throw error;
        setMessage({ type: "success", text: "Berhasil masuk ke akun Anda." });
        await refreshProfile();
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            data: { full_name: displayName.trim() || "Pejuang ASN" },
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (error) throw error;

        if (data.session) {
          setMessage({
            type: "success",
            text: "Pendaftaran berhasil! Anda langsung masuk ke akun.",
          });
          await refreshProfile();
        } else {
          setPendingConfirmEmail(trimmedEmail);
          setMessage({
            type: "success",
            text: `Pendaftaran berhasil! Cek kotak masuk (atau folder Spam) pada ${trimmedEmail} lalu klik tautan verifikasi sebelum login.`,
          });
        }
      }
    } catch (err) {
      const raw =
        err instanceof Error ? err.message : "Gagal memproses autentikasi.";
      if (raw.toLowerCase().includes("email not confirmed")) {
        setPendingConfirmEmail(trimmedEmail);
      }
      setMessage({
        type: "error",
        text: translateAuthError(raw),
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResendVerification() {
    if (!supabaseEnabled || !pendingConfirmEmail) return;
    setResendingEmail(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: pendingConfirmEmail,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) throw error;
      setMessage({
        type: "success",
        text: `Tautan verifikasi baru sudah dikirim ulang ke ${pendingConfirmEmail}.`,
      });
    } catch (err) {
      const raw =
        err instanceof Error
          ? err.message
          : "Gagal mengirim ulang email verifikasi.";
      setMessage({ type: "error", text: translateAuthError(raw) });
    } finally {
      setResendingEmail(false);
    }
  }

  async function handleGoogleLogin() {
    if (!supabaseEnabled || !googleEnabled) return;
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
      const raw =
        err instanceof Error ? err.message : "Gagal masuk dengan Google.";
      setMessage({
        type: "error",
        text: translateAuthError(raw),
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
      if (!res.ok)
        throw new Error(data.error ?? "Gagal menyinkronkan riwayat.");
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
    <main className="px-4 py-8 text-slate-900 sm:py-12">
      <div className="mx-auto max-w-md space-y-5">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white p-2 shadow-xs">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="Logo CATSimulasi"
              width={36}
              height={36}
              className="h-8 w-8 object-contain"
            />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#13315C]">
            Akun CATSimulasi
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Login bersifat opsional untuk sinkronisasi riwayat cloud dan masuk
            papan peringkat nasional.
          </p>
        </div>

        {loadingProfile ? (
          <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-500 shadow-xs">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Memuat...
          </div>
        ) : !supabaseEnabled || !sessionState?.configured ? (
          <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 text-sm shadow-xs">
            <div className="font-semibold text-slate-900">
              Mode Lokal Sedang Aktif
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              Seluruh tryout, TIU tanpa batas, remedial, dan analitik sudah bisa
              digunakan langsung tanpa login. Riwayat tersimpan di browser ini.
            </p>
            <div className="flex gap-2">
              <Link
                href="/tryout/skd-paket-1"
                className="rounded-lg bg-[#13315C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0D2445]"
              >
                Mulai Tryout
              </Link>
              <Link
                href="/analytics"
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Lihat Analitik
              </Link>
            </div>
          </section>
        ) : sessionState.user ? (
          <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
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
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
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
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#13315C]"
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
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#13315C]"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-[#13315C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0D2445] disabled:opacity-60"
              >
                {submitting ? "Menyimpan..." : "Simpan Profil"}
              </button>
            </form>

            {message && (
              <div
                className={cn(
                  "flex items-start gap-2 rounded-lg border p-3 text-xs font-medium",
                  message.type === "success"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-red-200 bg-red-50 text-red-700"
                )}
              >
                {message.type === "success" ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <span>{message.text}</span>
              </div>
            )}
          </section>
        ) : (
          <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-md shadow-slate-900/5">
            <div className="flex h-1 w-full">
              <div className="w-3/5 bg-[#13315C]" />
              <div className="w-1/4 bg-[#1B9A8B]" />
              <div className="w-[15%] bg-[#F2921D]" />
            </div>
            <div className="space-y-4 p-5 sm:p-6">
            <div className="grid grid-cols-2 gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1 text-xs">
              <button
                type="button"
                onClick={() => {
                  setAuthMode("login");
                  setMessage(null);
                }}
                className={cn(
                  "rounded-md py-1.5 font-semibold transition-colors",
                  authMode === "login"
                    ? "bg-white text-[#13315C] shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                )}
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode("register");
                  setMessage(null);
                }}
                className={cn(
                  "rounded-md py-1.5 font-semibold transition-colors",
                  authMode === "register"
                    ? "bg-white text-[#13315C] shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                )}
              >
                Daftar
              </button>
            </div>

            <form onSubmit={handleEmailAuth} className="space-y-3">
              {authMode === "register" && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    placeholder="Contoh: Budi Santoso"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#13315C]"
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
                  autoComplete="email"
                  placeholder="nama@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#13315C]"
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
                  autoComplete={
                    authMode === "login" ? "current-password" : "new-password"
                  }
                  placeholder="Minimal 6 karakter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#13315C]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#13315C] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0D2445] disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>
                  {submitting
                    ? "Memproses..."
                    : authMode === "login"
                      ? "Masuk"
                      : "Daftar Sekarang"}
                </span>
              </button>
            </form>

            {googleEnabled && (
              <>
                <div className="relative py-1">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-200" />
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="bg-white px-2 text-slate-400">atau</span>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleGoogleLogin()}
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60"
                >
                  Masuk dengan Google
                </button>
              </>
            )}

            {message && (
              <div
                className={cn(
                  "space-y-2 rounded-lg border p-3 text-xs font-medium",
                  message.type === "success"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-red-200 bg-red-50 text-red-700"
                )}
              >
                <div className="flex items-start gap-2">
                  {message.type === "success" ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  )}
                  <span>{message.text}</span>
                </div>
                {pendingConfirmEmail && (
                  <button
                    type="button"
                    disabled={resendingEmail}
                    onClick={() => void handleResendVerification()}
                    className="ml-6 underline hover:no-underline disabled:opacity-60"
                  >
                    {resendingEmail
                      ? "Mengirim ulang..."
                      : "Kirim ulang email verifikasi"}
                  </button>
                )}
              </div>
            )}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
