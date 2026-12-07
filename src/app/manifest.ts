import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CATSimulasi — Simulasi CAT CPNS SKD",
    short_name: "CATSimulasi",
    description:
      "Simulasi CAT CPNS SKD lengkap (110 soal TWK, TIU, TKP), latihan TIU tanpa batas, dan mode remedial gratis.",
    start_url: "/",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#1d4ed8",
    lang: "id",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
