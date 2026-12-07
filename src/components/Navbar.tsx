"use client";

import { useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4">
        <Link
          href="/"
          className="shrink-0 py-3.5 text-base font-bold tracking-tight text-slate-900"
        >
          CATSimulasi
        </Link>

        <nav className="flex items-center gap-1 overflow-x-auto sm:gap-2">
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
                  "inline-flex shrink-0 items-center gap-1.5 border-b-2 px-2.5 py-3.5 text-sm font-medium transition-colors",
                  active
                    ? "border-blue-700 text-blue-700"
                    : "border-transparent text-slate-600 hover:text-slate-900"
                )}
              >
                <span>{link.label}</span>
                {typeof link.badge === "number" && link.badge > 0 && (
                  <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-800">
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
            "shrink-0 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm",
            pathname.startsWith("/auth")
              ? "border-blue-700 bg-blue-700 text-white"
              : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
          )}
        >
          Akun
        </Link>
      </div>
    </header>
  );
}
