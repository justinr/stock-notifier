import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { supabase } from "@/lib/supabase";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as { id?: string }).id ?? "demo";

  if (!supabase) {
    return NextResponse.json({ athSoundUrl: "", dayLowSoundUrl: "" });
  }

  const { data, error } = await supabase
    .from("alert_settings")
    .select("ath_sound_url, day_low_sound_url")
    .eq("user_id", userId)
    .single();

  if (error && error.code !== "PGRST116") {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({
    athSoundUrl: data?.ath_sound_url ?? "",
    dayLowSoundUrl: data?.day_low_sound_url ?? "",
  });
}

export async function PUT(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as { id?: string }).id ?? "demo";
  const body = await request.json();
  const athSoundUrl = (body.athSoundUrl as string) ?? "";
  const dayLowSoundUrl = (body.dayLowSoundUrl as string) ?? "";

  if (!supabase) {
    return NextResponse.json({ athSoundUrl, dayLowSoundUrl });
  }

  const { error } = await supabase.from("alert_settings").upsert(
    { user_id: userId, ath_sound_url: athSoundUrl, day_low_sound_url: dayLowSoundUrl },
    { onConflict: "user_id" }
  );
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ athSoundUrl, dayLowSoundUrl });
}
