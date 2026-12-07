import { NextResponse } from "next/server";
import { listPublishedPackages } from "@/lib/exam-repository";

export async function GET() {
  const packages = await listPublishedPackages();

  return NextResponse.json(
    { packages },
    {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    }
  );
}
