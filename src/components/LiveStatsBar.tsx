"use client";

import { Suspense, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  Activity,
  BookOpenCheck,
  CheckCircle2,
  Clock,
  Users,
} from "lucide-react";
import type { LiveStatsPayload } from "@/app/api/stats/live/route";

const VISITOR_KEY = "catsimulasi-visitor-counted-v1";
const SESSION_KEY = "catsimulasi-live-session-v1";

function getOrCreateSessionId(): string {
  if (typeof window === "undefined") return "server-session";
  try {
    const existing = window.sessionStorage.getItem(SESSION_KEY);
    if (existing && existing.length >= 8) return existing;
    const generated =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `cs-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    window.sessionStorage.setItem(SESSION_KEY, generated);
    return generated;
  } catch {
    return `cs-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

function formatWibTime(date: Date): string {
  try {
    const formatted = new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(date);
    return `${formatted.replaceAll(".", ":")} WIB`;
  } catch {
    return "";
  }
}

function formatNumber(n: number): string {
  return new Intl.NumberFormat("id-ID").format(n);
}

function LiveStatsBarInner() {
  const pathname = usePathname();
  const [stats, setStats] = useState<LiveStatsPayload | null>(null);
  const [wibClock, setWibClock] = useState<string>("");

  useEffect(() => {
    let active = true;
    const sessionId = getOrCreateSessionId();

    const ping = async (checkNewVisitor: boolean) => {
      let isNewVisitor = false;
      if (checkNewVisitor) {
        try {
          isNewVisitor = !window.localStorage.getItem(VISITOR_KEY);
        } catch {
          isNewVisitor = false;
        }
      }

      try {
        const res = await fetch("/api/stats/live", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId,
            isNewVisitor,
            pagePath: pathname || "/",
          }),
        });
        if (!res.ok) return;
        const data = (await res.json()) as LiveStatsPayload;
        if (!active) return;
        setStats(data);
        if (isNewVisitor) {
          try {
            window.localStorage.setItem(VISITOR_KEY, "1");
          } catch {
            // abaikan jika storage terbatas
          }
        }
      } catch {
        // biarkan fallback tampilan tetap rapi
      }
    };

    void ping(true);
    const heartbeatTimer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void ping(false);
      }
    }, 60_000);

    return () => {
      active = false;
      window.clearInterval(heartbeatTimer);
    };
  }, [pathname]);

  useEffect(() => {
    const tick = () => setWibClock(formatWibTime(new Date()));
    const initTimer = window.setTimeout(tick, 0);
    const interval = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(interval);
    };
  }, []);

  const onlineNow = stats?.onlineNow ?? 1;
  const totalVisitors = stats?.totalVisitors ?? 1;
  const totalSubmissions = stats?.totalSubmissions ?? 0;
  const totalQuestions = stats?.totalQuestions ?? 235;
  const totalPackages = stats?.totalPackages ?? 5;

  return (
    <section
      aria-label="Statistik langsung platform"
      className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-lg shadow-slate-900/6"
    >
      {/* Bar header status live */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/70 px-4 py-2 text-xs">
        <div className="flex items-center gap-2 font-medium text-slate-700">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#1B9A8B] opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#1B9A8B]" />
          </span>
          <span>Status Platform: Aktif</span>
          <span className="hidden text-slate-300 sm:inline">•</span>
          <span className="hidden text-slate-500 sm:inline">
            Data diperbarui langsung
          </span>
        </div>

        <div className="flex items-center gap-1.5 font-mono text-[11px] font-medium text-slate-600">
          <Clock className="h-3.5 w-3.5 text-[#13315C]" />
          <span>{wibClock || "WIB"}</span>
        </div>
      </div>

      {/* Grid 4 metrik live */}
      <div className="grid grid-cols-2 divide-y divide-slate-100 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        <div className="flex items-center gap-3 p-3.5 sm:px-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1B9A8B]/10 text-[#1B9A8B]">
            <Activity className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-bold tracking-tight text-slate-900">
                {formatNumber(onlineNow)}
              </span>
              <span className="text-[11px] font-semibold text-[#1B9A8B]">
                Live
              </span>
            </div>
            <div className="truncate text-xs text-slate-500">Sedang Online</div>
          </div>
        </div>

        <div className="flex items-center gap-3 border-l border-slate-100 p-3.5 sm:border-l-0 sm:px-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#13315C]/10 text-[#13315C]">
            <Users className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="text-lg font-bold tracking-tight text-slate-900">
              {formatNumber(totalVisitors)}
            </div>
            <div className="truncate text-xs text-slate-500">
              Total Pengguna
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 p-3.5 sm:px-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="text-lg font-bold tracking-tight text-slate-900">
              {formatNumber(totalSubmissions)}
            </div>
            <div className="truncate text-xs text-slate-500">
              Simulasi Selesai
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 border-l border-slate-100 p-3.5 sm:border-l-0 sm:px-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F2921D]/15 text-[#C96E07]">
            <BookOpenCheck className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="text-lg font-bold tracking-tight text-slate-900">
              {formatNumber(totalQuestions)}
              <span className="ml-1 text-xs font-medium text-slate-500">
                soal
              </span>
            </div>
            <div className="truncate text-xs text-slate-500">
              {totalPackages} Paket Aktif
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function LiveStatsBar() {
  return (
    <Suspense
      fallback={
        <div className="h-[118px] rounded-xl border border-slate-200/90 bg-white shadow-xs" />
      }
    >
      <LiveStatsBarInner />
    </Suspense>
  );
}
