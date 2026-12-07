import { EXAM_TRACK_RULES } from "@/config/exam-rules";
import {
  formatDateId,
  formatDurationReadable,
} from "@/features/cat-engine/format";
import type { SubmitExamResponse } from "@/types/exam";

export function buildWhatsappSummaryText(attempt: SubmitExamResponse): string {
  const { report } = attempt;
  const trackLabel = EXAM_TRACK_RULES[report.track].label;
  const status = report.isPassed
    ? "LULUS PASSING GRADE"
    : "BELUM LULUS PASSING GRADE";

  const lines = [
    `Hasil ${attempt.packageTitle}`,
    `Status: ${status} (${trackLabel})`,
    `Total Skor: ${report.totalScore}/${report.maxTotal}`,
  ];

  if (report.maxTwk > 0) {
    lines.push(`- TWK: ${report.scoreTwk}/${report.maxTwk}`);
  }
  if (report.maxTiu > 0) {
    lines.push(`- TIU: ${report.scoreTiu}/${report.maxTiu}`);
  }
  if (report.maxTkp > 0) {
    lines.push(`- TKP: ${report.scoreTkp}/${report.maxTkp}`);
  }

  lines.push(`Durasi: ${formatDurationReadable(attempt.durationSeconds)}`);
  lines.push("");
  lines.push("Coba simulasi CAT CPNS gratis: https://catsimulasi.vercel.app");

  return lines.join("\n");
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function downloadScoreCardPng(attempt: SubmitExamResponse): void {
  const canvas = document.createElement("canvas");
  const width = 1080;
  const height = 1350;
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const { report } = attempt;
  const trackLabel = EXAM_TRACK_RULES[report.track].label;

  // Latar belakang abu terang bersih
  ctx.fillStyle = "#f1f5f9";
  ctx.fillRect(0, 0, width, height);

  // Kartu putih utama
  const pad = 64;
  drawRoundedRect(ctx, pad, pad, width - pad * 2, height - pad * 2, 24);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#cbd5e1";
  ctx.stroke();

  // Header biru tua solid (gaya rapor resmi)
  drawRoundedRect(ctx, pad, pad, width - pad * 2, 160, 24);
  ctx.fillStyle = "#1e3a8a";
  ctx.fill();
  // Ratakan sudut bawah header
  ctx.fillRect(pad, pad + 130, width - pad * 2, 30);

  ctx.fillStyle = "#ffffff";
  ctx.font = "700 42px system-ui, -apple-system, sans-serif";
  ctx.fillText("CATSimulasi", pad + 56, pad + 82);

  ctx.fillStyle = "#bfdbfe";
  ctx.font = "500 24px system-ui, -apple-system, sans-serif";
  ctx.fillText("Rapor Hasil Simulasi CAT CPNS (SKD)", pad + 56, pad + 124);

  // Status Lulus / Belum Lulus
  const statusY = pad + 210;
  drawRoundedRect(ctx, pad + 56, statusY, width - (pad + 56) * 2, 86, 12);
  ctx.fillStyle = report.isPassed ? "#ecfdf5" : "#fef2f2";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = report.isPassed ? "#10b981" : "#ef4444";
  ctx.stroke();

  ctx.fillStyle = report.isPassed ? "#047857" : "#b91c1c";
  ctx.font = "700 30px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(
    report.isPassed ? "LULUS PASSING GRADE" : "BELUM LULUS PASSING GRADE",
    width / 2,
    statusY + 54
  );

  // Nama Paket & Jalur
  ctx.textAlign = "left";
  ctx.fillStyle = "#0f172a";
  ctx.font = "700 32px system-ui, -apple-system, sans-serif";
  const shortTitle =
    attempt.packageTitle.length > 42
      ? `${attempt.packageTitle.slice(0, 42)}...`
      : attempt.packageTitle;
  ctx.fillText(shortTitle, pad + 56, statusY + 150);

  ctx.fillStyle = "#475569";
  ctx.font = "500 24px system-ui, -apple-system, sans-serif";
  ctx.fillText(
    `${trackLabel}  ·  Durasi ${formatDurationReadable(attempt.durationSeconds)}`,
    pad + 56,
    statusY + 190
  );

  // Kotak Total Skor
  const totalBoxY = statusY + 235;
  drawRoundedRect(ctx, pad + 56, totalBoxY, width - (pad + 56) * 2, 220, 16);
  ctx.fillStyle = "#f8fafc";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#e2e8f0";
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#64748b";
  ctx.font = "600 24px system-ui, -apple-system, sans-serif";
  ctx.fillText("TOTAL SKOR", width / 2, totalBoxY + 58);

  ctx.fillStyle = "#0f172a";
  ctx.font = "800 108px ui-monospace, SFMono-Regular, monospace";
  ctx.fillText(`${report.totalScore}`, width / 2, totalBoxY + 165);

  ctx.fillStyle = "#64748b";
  ctx.font = "500 24px system-ui, -apple-system, sans-serif";
  ctx.fillText(`dari maksimal ${report.maxTotal}`, width / 2, totalBoxY + 202);

  // Kartu Rincian Subtes
  const activeSubs = [
    {
      code: "TWK",
      score: report.scoreTwk,
      max: report.maxTwk,
      min: report.minTwk,
      passed: report.passedTwk,
    },
    {
      code: "TIU",
      score: report.scoreTiu,
      max: report.maxTiu,
      min: report.minTiu,
      passed: report.passedTiu,
    },
    {
      code: "TKP",
      score: report.scoreTkp,
      max: report.maxTkp,
      min: report.minTkp,
      passed: report.passedTkp,
    },
  ].filter((s) => s.max > 0);

  const subY = totalBoxY + 260;
  const innerWidth = width - (pad + 56) * 2;
  const gap = 24;
  const colW = (innerWidth - gap * (activeSubs.length - 1)) / activeSubs.length;

  activeSubs.forEach((sub, idx) => {
    const x = pad + 56 + idx * (colW + gap);
    drawRoundedRect(ctx, x, subY, colW, 200, 14);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = sub.passed ? "#10b981" : "#ef4444";
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = "#334155";
    ctx.font = "700 26px system-ui, -apple-system, sans-serif";
    ctx.fillText(sub.code, x + colW / 2, subY + 48);

    ctx.fillStyle = "#0f172a";
    ctx.font = "800 58px ui-monospace, SFMono-Regular, monospace";
    ctx.fillText(`${sub.score}`, x + colW / 2, subY + 120);

    ctx.fillStyle = sub.passed ? "#047857" : "#b91c1c";
    ctx.font = "600 22px system-ui, -apple-system, sans-serif";
    ctx.fillText(
      sub.min > 0 ? `PG ≥ ${sub.min} (${sub.passed ? "Lulus" : "Kurang"})` : `Maks ${sub.max}`,
      x + colW / 2,
      subY + 168
    );
  });

  // Footer
  const footerY = height - pad - 88;
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pad + 56, footerY - 30);
  ctx.lineTo(width - pad - 56, footerY - 30);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#1d4ed8";
  ctx.font = "700 26px system-ui, -apple-system, sans-serif";
  ctx.fillText("catsimulasi.vercel.app", pad + 56, footerY + 18);

  ctx.textAlign = "right";
  ctx.fillStyle = "#64748b";
  ctx.font = "500 22px system-ui, -apple-system, sans-serif";
  ctx.fillText(formatDateId(attempt.submittedAt), width - pad - 56, footerY + 18);

  const link = document.createElement("a");
  link.download = `skor-${attempt.packageSlug}-${report.totalScore}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
