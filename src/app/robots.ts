import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/admin", "/auth/callback"],
      },
    ],
    sitemap: "https://catsimulasi.vercel.app/sitemap.xml",
    host: "https://catsimulasi.vercel.app",
  };
}
