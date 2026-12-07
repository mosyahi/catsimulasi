import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const UpdateProfileSchema = z.object({
  displayName: z.string().trim().min(2, "Minimal 2 karakter").max(50),
  targetFormation: z.string().trim().max(100).optional().nullable(),
});

export async function GET() {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return NextResponse.json({
      configured: false,
      user: null,
      profile: null,
    });
  }

  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({
        configured: true,
        user: null,
        profile: null,
      });
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("id, display_name, target_formation, role, created_at")
      .eq("id", user.id)
      .single();

    return NextResponse.json({
      configured: true,
      user: {
        id: user.id,
        email: user.email ?? null,
      },
      profile: profile ?? {
        id: user.id,
        display_name: "Pejuang ASN",
        target_formation: null,
        role: "user",
      },
    });
  } catch {
    return NextResponse.json({
      configured: false,
      user: null,
      profile: null,
    });
  }
}

export async function PATCH(request: Request) {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return NextResponse.json(
      { error: "Supabase belum dikonfigurasi." },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  const parsed = UpdateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Input profil tidak valid.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("profiles")
    .update({
      display_name: parsed.data.displayName,
      target_formation: parsed.data.targetFormation || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id)
    .select("id, display_name, target_formation, role")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ profile: data });
}
