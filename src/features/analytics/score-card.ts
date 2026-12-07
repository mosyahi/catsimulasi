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

function loadLogoImage(): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = "/logo.png";
  });
}

export async function downloadScoreCardPng(
  attempt: SubmitExamResponse
): Promise<void> {
  const canvas = document.createElement("canvas");
  const width = 1080;
  const height = 1350;
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const logoImg = await loadLogoImage();
  const { report } = attempt;
  const trackLabel = EXAM_TRACK_RULES[report.track].label;

  // Latar belakang abu terang bersih
  ctx.fillStyle = "#f1f5f9";
  ctx.fillRect(0, 0, width, height);

  // Kartu putih utama
  const pad = 64;
  const cardW = width - pad * 2;
  const cardH = height - pad * 2;
  drawRoundedRect(ctx, pad, pad, cardW, cardH, 28);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#cbd5e1";
  ctx.stroke();

  // Header Deep Navy (#13315C) sesuai identitas logo
  drawRoundedRect(ctx, pad, pad, cardW, 174, 28);
  ctx.fillStyle = "#13315C";
  ctx.fill();
  ctx.fillRect(pad, pad + 140, cardW, 34);

  // Garis aksen tipis Teal + Amber di bawah header
  ctx.fillStyle = "#1B9A8B";
  ctx.fillRect(pad, pad + 174, cardW * 0.65, 8);
  ctx.fillStyle = "#F2921D";
  ctx.fillRect(pad + cardW * 0.65, pad + 174, cardW * 0.35, 8);

  // Emblem Logo di header
  const textStartX = logoImg ? pad + 168 : pad + 56;
  if (logoImg) {
    drawRoundedRect(ctx, pad + 52, pad + 38, 96, 96, 20);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.drawImage(logoImg, pad + 62, pad + 48, 76, 76);
  }

  ctx.textAlign = "left";
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 44px system-ui, -apple-system, sans-serif";
  ctx.fillText("CATSimulasi", textStartX, pad + 88);

  ctx.fillStyle = "#94d2cb";
  ctx.font = "600 24px system-ui, -apple-system, sans-serif";
  ctx.fillText("Rapor Resmi Simulasi CAT CPNS (SKD)", textStartX, pad + 128);

  // Status Lulus / Belum Lulus
  const statusY = pad + 226;
  drawRoundedRect(ctx, pad + 56, statusY, width - (pad + 56) * 2, 86, 14);
  ctx.fillStyle = report.isPassed ? "#ecfdf5" : "#fef2f2";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = report.isPassed ? "#1B9A8B" : "#ef4444";
  ctx.stroke();

  ctx.fillStyle = report.isPassed ? "#136F63" : "#b91c1c";
  ctx.font = "700 30px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(
    report.isPassed ? "LULUS PASSING GRADE" : "BELUM LULUS PASSING GRADE",
    width / 2,
    statusY + 54
  );

  // Nama Paket & Jalur
  ctx.textAlign = "left";
  ctx.fillStyle = "#13315C";
  ctx.font = "700 32px system-ui, -apple-system, sans-serif";
  const shortTitle =
    attempt.packageTitle.length > 42
      ? `${attempt.packageTitle.slice(0, 42)}...`
      : attempt.packageTitle;
  ctx.fillText(shortTitle, pad + 56, statusY + 148);

  ctx.fillStyle = "#475569";
  ctx.font = "500 24px system-ui, -apple-system, sans-serif";
  ctx.fillText(
    `${trackLabel}  ·  Durasi ${formatDurationReadable(attempt.durationSeconds)}`,
    pad + 56,
    statusY + 188
  );

  // Kotak Total Skor
  const totalBoxY = statusY + 230;
  drawRoundedRect(ctx, pad + 56, totalBoxY, width - (pad + 56) * 2, 220, 18);
  ctx.fillStyle = "#f8fafc";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#e2e8f0";
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#64748b";
  ctx.font = "700 24px system-ui, -apple-system, sans-serif";
  ctx.fillText("TOTAL SKOR SKD", width / 2, totalBoxY + 56);

  ctx.fillStyle = "#13315C";
  ctx.font = "800 108px ui-monospace, SFMono-Regular, monospace";
  ctx.fillText(`${report.totalScore}`, width / 2, totalBoxY + 164);

  ctx.fillStyle = "#64748b";
  ctx.font = "500 24px system-ui, -apple-system, sans-serif";
  ctx.fillText(`dari maksimal ${report.maxTotal}`, width / 2, totalBoxY + 200);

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

  const subY = totalBoxY + 256;
  const innerWidth = width - (pad + 56) * 2;
  const gap = 24;
  const colW = (innerWidth - gap * (activeSubs.length - 1)) / activeSubs.length;

  activeSubs.forEach((sub, idx) => {
    const x = pad + 56 + idx * (colW + gap);
    drawRoundedRect(ctx, x, subY, colW, 198, 16);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = sub.passed ? "#1B9A8B" : "#ef4444";
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = "#13315C";
    ctx.font = "700 26px system-ui, -apple-system, sans-serif";
    ctx.fillText(sub.code, x + colW / 2, subY + 48);

    ctx.fillStyle = "#0f172a";
    ctx.font = "800 58px ui-monospace, SFMono-Regular, monospace";
    ctx.fillText(`${sub.score}`, x + colW / 2, subY + 118);

    ctx.fillStyle = sub.passed ? "#136F63" : "#b91c1c";
    ctx.font = "600 22px system-ui, -apple-system, sans-serif";
    ctx.fillText(
      sub.min > 0
        ? `PG ≥ ${sub.min} (${sub.passed ? "Lulus" : "Kurang"})`
        : `Maks ${sub.max}`,
      x + colW / 2,
      subY + 166
    );
  });

  // Footer
  const footerY = height - pad - 82;
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pad + 56, footerY - 28);
  ctx.lineTo(width - pad - 56, footerY - 28);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#13315C";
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
