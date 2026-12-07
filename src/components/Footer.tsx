import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white pb-24 pt-10 text-slate-600 md:pb-10">
      <div className="mx-auto max-w-5xl px-4">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-3 sm:col-span-2 lg:col-span-1">
            <Link href="/" className="inline-flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo.png"
                alt="Logo CATSimulasi"
                width={32}
                height={32}
                className="h-8 w-8 object-contain"
              />
              <span className="text-base font-extrabold tracking-tight text-[#13315C]">
                CAT<span className="text-[#1B9A8B]">Simulasi</span>
              </span>
            </Link>
            <p className="text-xs leading-relaxed text-slate-500">
              Platform simulasi CAT CPNS (SKD) yang ringan, akurat, dan bisa
              diulang kapan saja tanpa wajib login. Dilengkapi timer 100 menit,
              pembahasan detail, dan latihan TIU tanpa batas.
            </p>
            <div className="inline-flex items-center gap-1.5 rounded-md border border-[#1B9A8B]/25 bg-[#1B9A8B]/8 px-2.5 py-1 text-[11px] font-semibold text-[#136F63]">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Mengacu Standar SKD BKN</span>
            </div>
          </div>

          {/* Menu Simulasi */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Simulasi &amp; Latihan
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link
                  href="/tryout/skd-paket-1"
                  className="transition-colors hover:text-[#13315C] hover:underline"
                >
                  Tryout SKD 110 Soal
                </Link>
              </li>
              <li>
                <Link
                  href="/tryout/skd-mini-15"
                  className="transition-colors hover:text-[#13315C] hover:underline"
                >
                  Pemanasan Mini 15 Soal
                </Link>
              </li>
              <li>
                <Link
                  href="/drill/tiu-unlimited"
                  className="transition-colors hover:text-[#13315C] hover:underline"
                >
                  TIU Numerik Tanpa Batas
                </Link>
              </li>
              <li>
                <Link
                  href="/drill"
                  className="transition-colors hover:text-[#13315C] hover:underline"
                >
                  Latihan Per Subtes (TWK · TIU · TKP)
                </Link>
              </li>
              <li>
                <Link
                  href="/remedial"
                  className="transition-colors hover:text-[#13315C] hover:underline"
                >
                  Mode Remedial Soal Salah
                </Link>
              </li>
            </ul>
          </div>

          {/* Fitur & Akun */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Evaluasi &amp; Akun
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link
                  href="/analytics"
                  className="transition-colors hover:text-[#13315C] hover:underline"
                >
                  Analitik &amp; Tren Skor
                </Link>
              </li>
              <li>
                <Link
                  href="/leaderboard"
                  className="transition-colors hover:text-[#13315C] hover:underline"
                >
                  Papan Peringkat Nasional
                </Link>
              </li>
              <li>
                <Link
                  href="/auth"
                  className="transition-colors hover:text-[#13315C] hover:underline"
                >
                  Masuk / Sinkronisasi Cloud
                </Link>
              </li>
              <li>
                <Link
                  href="/bantuan"
                  className="transition-colors hover:text-[#13315C] hover:underline"
                >
                  Pusat Bantuan &amp; FAQ
                </Link>
              </li>
              <li>
                <a
                  href="https://github.com/mosyahi/catsimulasi/issues"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-[#13315C] hover:underline"
                >
                  Kritik, Saran &amp; Issue (GitHub)
                </a>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="transition-colors hover:text-[#13315C] hover:underline"
                >
                  Panel Bank Soal
                </Link>
              </li>
            </ul>
          </div>

          {/* Informasi Standar */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Format SKD CPNS
            </h3>
            <div className="space-y-1.5 text-xs text-slate-500">
              <p>
                <strong className="font-semibold text-slate-700">TWK:</strong>{" "}
                30 soal · Ambang batas 65
              </p>
              <p>
                <strong className="font-semibold text-slate-700">TIU:</strong>{" "}
                35 soal · Ambang batas 80
              </p>
              <p>
                <strong className="font-semibold text-slate-700">TKP:</strong>{" "}
                45 soal · Ambang batas 166
              </p>
              <p className="pt-1 text-[11px] leading-relaxed text-slate-400">
                CATSimulasi adalah platform latihan independen untuk membantu
                persiapan CPNS dan bukan situs resmi BKN atau PANRB.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-slate-100 pt-5 text-xs text-slate-400 sm:flex-row">
          <p>© 2026 CATSimulasi. Seluruh hak cipta dilindungi.</p>
          <p>Dirancang ringan, cepat, dan ramah perangkat mobile.</p>
        </div>
      </div>
    </footer>
  );
}
