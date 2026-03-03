import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { supabase } from "@/lib/supabase";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as { id?: string }).id ?? "demo";

  if (!supabase) {
    return NextResponse.json({ symbols: [] });
  }

  const { data, error } = await supabase
    .from("watchlist")
    .select("symbol")
    .eq("user_id", userId);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({
    symbols: (data ?? []).map((r) => r.symbol),
  });
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as { id?: string }).id ?? "demo";
  const body = await request.json();
  const symbol = (body.symbol as string)?.toUpperCase().trim();
  if (!symbol) return NextResponse.json({ error: "Symbol required" }, { status: 400 });

  if (!supabase) {
    return NextResponse.json({ added: symbol });
  }

  const { error } = await supabase.from("watchlist").upsert(
    { user_id: userId, symbol },
    { onConflict: "user_id,symbol" }
  );
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ added: symbol });
}

export async function DELETE(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as { id?: string }).id ?? "demo";
  const { searchParams } = new URL(request.url);
  const symbol = searchParams.get("symbol")?.toUpperCase().trim();
  if (!symbol) return NextResponse.json({ error: "Symbol required" }, { status: 400 });

  if (!supabase) {
    return NextResponse.json({ removed: symbol });
  }

  const { error } = await supabase
    .from("watchlist")
    .delete()
    .eq("user_id", userId)
    .eq("symbol", symbol);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ removed: symbol });
}
