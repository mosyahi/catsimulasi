import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export interface LeaderboardEntry {
  rank: number;
  display_name: string;
  track: string;
  score_twk: number;
  score_tiu: number;
  score_tkp: number;
  total_score: number;
  is_passed: boolean;
  duration_seconds: number;
  created_at: string;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("package") ?? "skd-paket-1";

  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return NextResponse.json(
      {
        source: "local_only",
        packageSlug: slug,
        entries: [] as LeaderboardEntry[],
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        },
      }
    );
  }

  try {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase.rpc("get_package_leaderboard", {
      target_package_slug: slug,
      max_rows: 50,
    });

    if (error) {
      return NextResponse.json(
        {
          source: "local_only",
          packageSlug: slug,
          entries: [] as LeaderboardEntry[],
          warning: error.message,
        },
        { status: 200 }
      );
    }

    return NextResponse.json(
      {
        source: "supabase",
        packageSlug: slug,
        entries: (data ?? []) as LeaderboardEntry[],
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        },
      }
    );
  } catch {
    return NextResponse.json({
      source: "local_only",
      packageSlug: slug,
      entries: [] as LeaderboardEntry[],
    });
  }
}
