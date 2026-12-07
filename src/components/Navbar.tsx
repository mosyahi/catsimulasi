"use client";

import { useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserCircle2 } from "lucide-react";
import { useCatExamStore, useIsHydrated } from "@/features/cat-engine/store";
import { cn } from "@/lib/utils";

export function Navbar() {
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
    { href: "/", label: "Beranda" },
    { href: "/drill", label: "Latihan" },
    { href: "/remedial", label: "Remedial", badge: remedialCount },
    { href: "/analytics", label: "Analitik" },
    { href: "/leaderboard", label: "Peringkat" },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/90 backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-900/90">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-sm font-extrabold text-white">
            CAT
          </div>
          <div className="hidden md:block">
            <div className="text-base font-bold leading-none text-zinc-900 dark:text-zinc-100">
              CATSimulasi
            </div>
            <div className="text-[11px] text-zinc-500">
              Simulasi SKD CPNS Indonesia
            </div>
          </div>
        </Link>

        <nav className="flex items-center gap-1 overflow-x-auto py-0.5 sm:gap-1.5">
          {links.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition sm:px-3 sm:text-sm",
                  active
                    ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                    : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                )}
              >
                <span>{link.label}</span>
                {typeof link.badge === "number" && link.badge > 0 && (
                  <span className="rounded-full bg-amber-500 px-1.5 py-0.2 text-[10px] font-bold text-white">
                    {link.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <Link
          href="/auth"
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition sm:text-sm",
            pathname.startsWith("/auth")
              ? "border-emerald-600 bg-emerald-600 text-white"
              : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          )}
        >
          <UserCircle2 className="h-4 w-4" />
          <span className="hidden sm:inline">Akun</span>
        </Link>
      </div>
    </header>
  );
}
