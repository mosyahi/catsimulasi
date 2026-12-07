import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { z } from "zod";

export interface LiveStatsPayload {
  onlineNow: number;
  totalVisitors: number;
  totalSubmissions: number;
  totalQuestions: number;
  totalPackages: number;
  source: "supabase" | "fallback";
  updatedAt: string;
}

const HeartbeatSchema = z.object({
  sessionId: z.string().trim().min(8).max(80),
  isNewVisitor: z.boolean().optional().default(false),
  pagePath: z.string().trim().max(120).optional().default("/"),
});

function getStatsSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) return null;

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

function mapRpcPayload(
  raw: unknown,
  source: "supabase" | "fallback"
): LiveStatsPayload {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;

  return {
    onlineNow: Math.max(1, Number(obj.online_now ?? 1) || 1),
    totalVisitors: Math.max(1, Number(obj.total_visitors ?? 1) || 1),
    totalSubmissions: Math.max(0, Number(obj.total_submissions ?? 0) || 0),
    totalQuestions: Math.max(110, Number(obj.total_questions ?? 235) || 235),
    totalPackages: Math.max(1, Number(obj.total_packages ?? 5) || 5),
    source,
    updatedAt: new Date().toISOString(),
  };
}

function fallbackPayload(): LiveStatsPayload {
  return {
    onlineNow: 1,
    totalVisitors: 1,
    totalSubmissions: 0,
    totalQuestions: 235,
    totalPackages: 5,
    source: "fallback",
    updatedAt: new Date().toISOString(),
  };
}

export async function GET() {
  const client = getStatsSupabaseClient();
  if (!client) {
    return NextResponse.json(fallbackPayload(), {
      headers: {
        "Cache-Control": "public, s-maxage=15, stale-while-revalidate=30",
      },
    });
  }

  try {
    const { data, error } = await client.rpc("get_live_site_stats");
    if (error || !data) {
      return NextResponse.json(fallbackPayload(), {
        headers: {
          "Cache-Control": "public, s-maxage=15, stale-while-revalidate=30",
        },
      });
    }

    return NextResponse.json(mapRpcPayload(data, "supabase"), {
      headers: {
        "Cache-Control": "public, s-maxage=15, stale-while-revalidate=30",
      },
    });
  } catch {
    return NextResponse.json(fallbackPayload(), {
      headers: {
        "Cache-Control": "public, s-maxage=15, stale-while-revalidate=30",
      },
    });
  }
}

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Payload tidak valid." },
      { status: 400 }
    );
  }

  const parsed = HeartbeatSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Parameter heartbeat tidak valid." },
      { status: 400 }
    );
  }

  const client = getStatsSupabaseClient();
  if (!client) {
    return NextResponse.json(fallbackPayload(), {
      headers: { "Cache-Control": "no-store" },
    });
  }

  try {
    const { data, error } = await client.rpc("record_site_heartbeat", {
      p_session_id: parsed.data.sessionId,
      p_is_new_visitor: parsed.data.isNewVisitor,
      p_page_path: parsed.data.pagePath,
    });

    if (error || !data) {
      return NextResponse.json(fallbackPayload(), {
        headers: { "Cache-Control": "no-store" },
      });
    }

    return NextResponse.json(mapRpcPayload(data, "supabase"), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json(fallbackPayload(), {
      headers: { "Cache-Control": "no-store" },
    });
  }
}
