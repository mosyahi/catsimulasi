import { ImageResponse } from "next/og";

export const alt = "CATSimulasi — Simulasi CAT CPNS SKD Lengkap & Berulang";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#f8fafc",
          padding: "64px",
          fontFamily: "system-ui, sans-serif",
          borderTop: "14px solid #1d4ed8",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div
            style={{
              backgroundColor: "#1d4ed8",
              color: "#ffffff",
              fontWeight: 800,
              fontSize: "28px",
              padding: "10px 18px",
              borderRadius: "10px",
            }}
          >
            CAT
          </div>
          <div
            style={{
              fontSize: "30px",
              fontWeight: 700,
              color: "#0f172a",
            }}
          >
            CATSimulasi
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "58px",
              fontWeight: 800,
              lineHeight: 1.15,
              color: "#0f172a",
            }}
          >
            Simulasi CAT CPNS (SKD) Gratis &amp; Bisa Diulang Terus
          </div>
          <div
            style={{
              fontSize: "26px",
              color: "#475569",
              lineHeight: 1.4,
            }}
          >
            110 Soal Standar BKN (TWK, TIU, TKP) · 100 Menit · Pembahasan
            Lengkap · TIU Tanpa Batas · Mode Remedial
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "2px solid #e2e8f0",
            paddingTop: "24px",
            fontSize: "24px",
            color: "#1d4ed8",
            fontWeight: 700,
          }}
        >
          <span>catsimulasi.vercel.app</span>
          <span style={{ color: "#64748b", fontWeight: 500 }}>
            Tanpa Wajib Login
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
