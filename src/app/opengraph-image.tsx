import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

export const alt =
  "CATSimulasi — Simulasi CAT CPNS SKD (110 Soal TWK, TIU, TKP) Gratis Standar BKN";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

async function loadLogoDataUri(): Promise<string> {
  const logoPath = path.join(process.cwd(), "public", "logo.png");
  const bytes = await readFile(logoPath);
  return `data:image/png;base64,${bytes.toString("base64")}`;
}

export default async function OpenGraphImage() {
  const logoDataUri = await loadLogoDataUri();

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
          fontFamily: "system-ui, -apple-system, sans-serif",
          position: "relative",
        }}
      >
        {/* Top 3-color brand bar matching the logo */}
        <div style={{ display: "flex", width: "100%", height: "14px" }}>
          <div style={{ width: "60%", height: "100%", backgroundColor: "#13315C" }} />
          <div style={{ width: "25%", height: "100%", backgroundColor: "#1B9A8B" }} />
          <div style={{ width: "15%", height: "100%", backgroundColor: "#F2921D" }} />
        </div>

        {/* Main Content */}
        <div
          style={{
            display: "flex",
            flex: 1,
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "48px 64px 44px 64px",
          }}
        >
          {/* Header Row: Logo + Brand + Status Badge */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "80px",
                  height: "80px",
                  borderRadius: "20px",
                  backgroundColor: "#ffffff",
                  border: "2px solid #e2e8f0",
                  padding: "10px",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={logoDataUri}
                  alt="Logo CATSimulasi"
                  width={60}
                  height={60}
                  style={{ objectFit: "contain" }}
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div
                  style={{
                    display: "flex",
                    fontSize: "40px",
                    fontWeight: 800,
                    letterSpacing: "-0.02em",
                    color: "#13315C",
                  }}
                >
                  <span>CAT</span>
                  <span style={{ color: "#1B9A8B" }}>Simulasi</span>
                </div>
                <div
                  style={{
                    fontSize: "18px",
                    fontWeight: 600,
                    color: "#64748b",
                    marginTop: "2px",
                  }}
                >
                  Platform Simulasi CAT CPNS Indonesia
                </div>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                backgroundColor: "#e6f5f3",
                border: "2px solid #1B9A8B",
                color: "#136F63",
                padding: "10px 22px",
                borderRadius: "999px",
                fontSize: "20px",
                fontWeight: 700,
              }}
            >
              <span>GRATIS · TANPA WAJIB LOGIN</span>
            </div>
          </div>

          {/* Center Headline */}
          <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <div
              style={{
                fontSize: "54px",
                fontWeight: 800,
                lineHeight: 1.14,
                color: "#13315C",
                letterSpacing: "-0.02em",
              }}
            >
              Simulasi CAT CPNS (SKD) Akurat, Ringan &amp; Bisa Diulang Terus
            </div>
            <div
              style={{
                fontSize: "25px",
                color: "#475569",
                lineHeight: 1.4,
              }}
            >
              110 Soal Standar BKN · Timer 100 Menit · Pembahasan Detail · TIU
              Numerik Tanpa Batas · Mode Remedial Soal Salah
            </div>
          </div>

          {/* Bottom Pills & Domain */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              borderTop: "2px solid #e2e8f0",
              paddingTop: "24px",
            }}
          >
            <div style={{ display: "flex", gap: "12px" }}>
              <div
                style={{
                  backgroundColor: "#13315C",
                  color: "#ffffff",
                  padding: "8px 18px",
                  borderRadius: "10px",
                  fontSize: "20px",
                  fontWeight: 700,
                }}
              >
                TWK 30
              </div>
              <div
                style={{
                  backgroundColor: "#1B9A8B",
                  color: "#ffffff",
                  padding: "8px 18px",
                  borderRadius: "10px",
                  fontSize: "20px",
                  fontWeight: 700,
                }}
              >
                TIU 35
              </div>
              <div
                style={{
                  backgroundColor: "#F2921D",
                  color: "#ffffff",
                  padding: "8px 18px",
                  borderRadius: "10px",
                  fontSize: "20px",
                  fontWeight: 700,
                }}
              >
                TKP 45
              </div>
            </div>

            <div
              style={{
                fontSize: "26px",
                fontWeight: 800,
                color: "#13315C",
              }}
            >
              catsimulasi.vercel.app
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
