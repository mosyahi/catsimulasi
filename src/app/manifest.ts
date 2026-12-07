import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CATSimulasi — Simulasi CAT CPNS SKD",
    short_name: "CATSimulasi",
    description:
      "Simulasi CAT CPNS SKD lengkap (110 soal TWK, TIU, TKP), latihan TIU tanpa batas, dan mode remedial gratis standar BKN.",
    start_url: "/",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#13315C",
    lang: "id",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
