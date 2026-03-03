"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { StockCard, type StockData } from "./StockCard";
import { AlertSettings } from "./AlertSettings";
import { isMarketOpen } from "@/lib/marketHours";
import { toZonedTime } from "date-fns-tz";

const POLL_INTERVAL_MS = 60000;

export function Watchlist() {
  const [symbols, setSymbols] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [stockData, setStockData] = useState<Record<string, StockData>>({});
  const [athSoundUrl, setAthSoundUrl] = useState("");
  const [dayLowSoundUrl, setDayLowSoundUrl] = useState("");
  const lastTradingDateRef = useRef<string>("");
  const playSound = useCallback((url: string) => {
    if (url) {
      try {
        const audio = new Audio(url);
        audio.volume = 0.5;
        audio.play().catch(() => playBeep());
      } catch {
        playBeep();
      }
    } else {
      playBeep();
    }
  }, []);

  function playBeep() {
    try {
      const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 880;
      osc.type = "sine";
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.3);
    } catch {
      // ignore
    }
  }

  const fetchWatchlist = useCallback(async () => {
    try {
      const res = await fetch("/api/watchlist");
      if (res.ok) {
        const { symbols: s } = await res.json();
        const apiSymbols = Array.isArray(s) ? s : [];
        if (apiSymbols.length > 0) {
          setSymbols(apiSymbols);
          return;
        }
      }
    } catch {
      // ignore
    }
    const stored = typeof window !== "undefined" ? localStorage.getItem("watchlist") : null;
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as string[];
        setSymbols(Array.isArray(parsed) ? parsed : []);
      } catch {
        setSymbols([]);
      }
    }
  }, []);

  useEffect(() => {
    fetchWatchlist();
  }, [fetchWatchlist]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("watchlist", JSON.stringify(symbols));
    }
  }, [symbols]);

  const addSymbol = useCallback(async () => {
    const sym = inputValue.trim().toUpperCase();
    if (!sym || symbols.includes(sym)) return;
    try {
      const res = await fetch("/api/watchlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symbol: sym }),
      });
      if (res.ok) {
        setSymbols((prev) => [...prev, sym]);
        setInputValue("");
        setStockData((prev) => ({
          ...prev,
          [sym]: {
            symbol: sym,
            price: null,
            allTimeHigh: 0,
            dayLow: Infinity,
          },
        }));
      }
    } catch {
      setSymbols((prev) => [...prev, sym]);
      setInputValue("");
      setStockData((prev) => ({
        ...prev,
        [sym]: { symbol: sym, price: null, allTimeHigh: 0, dayLow: Infinity },
      }));
    }
  }, [inputValue, symbols]);

  const removeSymbol = useCallback(async (sym: string) => {
    try {
      await fetch(`/api/watchlist?symbol=${encodeURIComponent(sym)}`, { method: "DELETE" });
    } catch {
      // ignore
    }
    setSymbols((prev) => prev.filter((s) => s !== sym));
    setStockData((prev) => {
      const next = { ...prev };
      delete next[sym];
      return next;
    });
  }, []);

  const fetchPrice = useCallback(async (sym: string) => {
    try {
      const res = await fetch(`/api/stock/${encodeURIComponent(sym)}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed");
      const price = json.price as number;
      const todayET = toZonedTime(new Date(), "America/New_York").toISOString().slice(0, 10);
      setStockData((prev) => {
        let next = prev;
        if (lastTradingDateRef.current && lastTradingDateRef.current !== todayET) {
          lastTradingDateRef.current = todayET;
          next = Object.fromEntries(
            Object.entries(prev).map(([k, v]) => [
              k,
              v ? { ...v, dayLow: Infinity } : v,
            ])
          ) as Record<string, StockData>;
        } else if (!lastTradingDateRef.current) {
          lastTradingDateRef.current = todayET;
        }
        const cur = next[sym] ?? {
          symbol: sym,
          price: null,
          allTimeHigh: 0,
          dayLow: Infinity,
        };
        const allTimeHigh = Math.max(cur.allTimeHigh, price);
        const dayLow = cur.dayLow === Infinity ? price : Math.min(cur.dayLow, price);
        return {
          ...next,
          [sym]: {
            ...cur,
            price,
            allTimeHigh,
            dayLow,
            error: undefined,
          },
        };
      });
    } catch (err) {
      setStockData((prev) => ({
        ...prev,
        [sym]: {
          symbol: sym,
          price: null,
          allTimeHigh: (prev[sym]?.allTimeHigh) ?? 0,
          dayLow: (prev[sym]?.dayLow) ?? Infinity,
          error: err instanceof Error ? err.message : "Error fetching",
        },
      }));
    }
  }, []);

  useEffect(() => {
    if (!isMarketOpen() || symbols.length === 0) return;
    symbols.forEach(fetchPrice);
    const id = setInterval(() => symbols.forEach(fetchPrice), POLL_INTERVAL_MS);
    return () => clearInterval(id);
  }, [symbols, fetchPrice]);

  const onAthAlert = useCallback(() => {
    playSound(athSoundUrl);
  }, [athSoundUrl, playSound]);

  const onDayLowAlert = useCallback(() => {
    playSound(dayLowSoundUrl);
  }, [dayLowSoundUrl, playSound]);

  const marketOpen = isMarketOpen();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Watchlist</h2>
        <div className="flex items-center gap-4">
          {!marketOpen && (
            <span className="text-amber-400 text-sm">Market closed</span>
          )}
          <AlertSettings onAthUrlChange={setAthSoundUrl} onDayLowUrlChange={setDayLowSoundUrl} />
        </div>
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value.toUpperCase())}
          onKeyDown={(e) => e.key === "Enter" && addSymbol()}
          placeholder="Add symbol (e.g. AAPL)"
          className="flex-1 px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 focus:ring-2 focus:ring-emerald-500"
        />
        <button
          onClick={addSymbol}
          className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-medium"
        >
          Add
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {symbols.map((sym) => (
          <StockCard
            key={sym}
            data={
              stockData[sym] ?? {
                symbol: sym,
                price: null,
                allTimeHigh: 0,
                dayLow: Infinity,
              }
            }
            onRemove={() => removeSymbol(sym)}
            onAthAlert={onAthAlert}
            onDayLowAlert={onDayLowAlert}
          />
        ))}
      </div>

      {symbols.length === 0 && (
        <p className="text-slate-500 text-center py-8">Add a stock symbol to get started.</p>
      )}
    </div>
  );
}
