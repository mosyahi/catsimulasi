import { NextResponse } from "next/server";
import { getSanitizedPackageQuestions } from "@/lib/exam-repository";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const result = await getSanitizedPackageQuestions(slug);

  if (!result) {
    return NextResponse.json(
      { error: "Paket tryout tidak ditemukan." },
      { status: 404 }
    );
  }

  return NextResponse.json(
    {
      package: result.pkg,
      questions: result.questions,
    },
    {
      headers: {
        // Cache di Vercel Edge agar 10.000 peserta bersamaan hanya hit DB 1x/jam
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    }
  );
}
