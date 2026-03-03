import { NextResponse } from "next/server";
import { isMarketOpen } from "@/lib/marketHours";

const ALPHA_VANTAGE_KEY = process.env.ALPHA_VANTAGE_API_KEY;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ symbol: string }> }
) {
  const { symbol } = await params;
  if (!symbol) return NextResponse.json({ error: "Symbol required" }, { status: 400 });

  const sym = symbol.toUpperCase();

  if (!ALPHA_VANTAGE_KEY) {
    return NextResponse.json({
      symbol: sym,
      price: 100 + Math.random() * 50,
      marketOpen: isMarketOpen(),
    });
  }

  try {
    const res = await fetch(
      `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${encodeURIComponent(sym)}&apikey=${ALPHA_VANTAGE_KEY}`
    );
    const data = await res.json();
    const quote = data["Global Quote"];
    if (!quote?.["05. price"]) {
      return NextResponse.json({ error: "Quote not found" }, { status: 404 });
    }
    const price = parseFloat(quote["05. price"]);
    return NextResponse.json({
      symbol: quote["01. symbol"] ?? sym,
      price,
      marketOpen: isMarketOpen(),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to fetch quote" },
      { status: 500 }
    );
  }
}
