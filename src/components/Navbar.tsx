"use client";

import { Suspense, useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  HelpCircle,
  Home,
  RotateCcw,
  Trophy,
  UserCircle2,
} from "lucide-react";
import { useCatExamStore, useIsHydrated } from "@/features/cat-engine/store";
import { cn } from "@/lib/utils";

function NavbarInner() {
  const pathname = usePathname();
  const hydrated = useIsHydrated();
  const completedAttempts = useCatExamStore((s) => s.completedAttempts);
  const masteredRemedialIds = useCatExamStore((s) => s.masteredRemedialIds);

  const remedialCount = useMemo(() => {
    if (!hydrated) return 0;
    const latest = new Map<string, { subtest: string; score: number }>();
    for (const attempt of completedAttempts) {
      for (const item of attempt.reviewItems) {
        if (!latest.has(item.questionId)) {
          latest.set(item.questionId, {
            subtest: item.subtest,
            score: item.earnedScore,
          });
        }
      }
    }
    const mastered = new Set(masteredRemedialIds);
    let count = 0;
    for (const [id, info] of latest.entries()) {
      const isWeak = info.subtest === "TKP" ? info.score < 4 : info.score < 5;
      if (isWeak && !mastered.has(id)) {
        count += 1;
      }
    }
    return count;
  }, [completedAttempts, hydrated, masteredRemedialIds]);

  const links = [
    { href: "/", label: "Beranda", icon: Home },
    { href: "/drill", label: "Latihan", icon: BookOpen },
    {
      href: "/remedial",
      label: "Remedial",
      icon: RotateCcw,
      badge: remedialCount,
    },
    { href: "/analytics", label: "Analitik", icon: BarChart3 },
    { href: "/leaderboard", label: "Peringkat", icon: Trophy },
  ];

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-15 max-w-5xl items-center justify-between gap-4 px-4">
          {/* Brand Logo */}
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5 focus:outline-none"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="Logo CATSimulasi"
              width={32}
              height={32}
              className="h-8 w-8 object-contain"
            />
            <div className="flex flex-col leading-none">
              <span className="text-[15px] font-extrabold tracking-tight text-[#13315C]">
                CAT<span className="text-[#1B9A8B]">Simulasi</span>
              </span>
              <span className="mt-0.5 text-[10px] font-medium tracking-wide text-slate-500">
                SKD CPNS · BKN
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-1 md:flex"
          >
            {links.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-[#13315C]/8 font-semibold text-[#13315C]"
                      : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                  )}
                >
                  <span>{link.label}</span>
                  {typeof link.badge === "number" && link.badge > 0 && (
                    <span className="rounded-full bg-[#F2921D]/15 px-1.5 py-0.5 text-[11px] font-bold text-[#B85D00]">
                      {link.badge > 99 ? "99+" : link.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Action */}
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/bantuan"
              title="Pusat Bantuan"
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors sm:px-3 sm:text-sm",
                pathname.startsWith("/bantuan")
                  ? "border-[#1B9A8B] bg-[#1B9A8B]/10 text-[#136F63]"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <HelpCircle className="h-4 w-4" />
              <span className="hidden sm:inline">Bantuan</span>
            </Link>
            <Link
              href="/auth"
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors sm:text-sm",
                pathname.startsWith("/auth")
                  ? "border-[#13315C] bg-[#13315C] text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
              )}
            >
              <UserCircle2 className="h-4 w-4" />
              <span>Akun</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Fixed Bottom Navigation */}
      <nav
        aria-label="Navigasi mobile"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/90 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5">
          {links.map((link) => {
            const active = isActive(link.href);
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "relative flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition-colors",
                  active ? "font-semibold text-[#13315C]" : "text-slate-500"
                )}
              >
                {active && (
                  <span className="absolute top-0 h-0.5 w-8 rounded-full bg-[#13315C]" />
                )}
                <span className="relative">
                  <Icon className="h-4.5 w-4.5" />
                  {typeof link.badge === "number" && link.badge > 0 && (
                    <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E05A1E] px-1 text-[9px] font-bold text-white">
                      {link.badge > 99 ? "99+" : link.badge}
                    </span>
                  )}
                </span>
                <span className="truncate">{link.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}

function NavbarFallback() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-15 max-w-5xl items-center justify-between gap-4 px-4">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 focus:outline-none"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.png"
            alt="Logo CATSimulasi"
            width={32}
            height={32}
            className="h-8 w-8 object-contain"
          />
          <div className="flex flex-col leading-none">
            <span className="text-[15px] font-extrabold tracking-tight text-[#13315C]">
              CAT<span className="text-[#1B9A8B]">Simulasi</span>
            </span>
            <span className="mt-0.5 text-[10px] font-medium tracking-wide text-slate-500">
              SKD CPNS · BKN
            </span>
          </div>
        </Link>
        <Link
          href="/auth"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 sm:text-sm"
        >
          <UserCircle2 className="h-4 w-4" />
          <span>Akun</span>
        </Link>
      </div>
    </header>
  );
}

export function Navbar() {
  return (
    <Suspense fallback={<NavbarFallback />}>
      <NavbarInner />
    </Suspense>
  );
}
