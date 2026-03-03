"use client";

import { useEffect, useRef, useCallback } from "react";

export type StockData = {
  symbol: string;
  price: number | null;
  allTimeHigh: number;
  dayLow: number;
  error?: string;
};

type Props = {
  data: StockData;
  onRemove: () => void;
  onAthAlert: () => void;
  onDayLowAlert: () => void;
};

export function StockCard({ data, onRemove, onAthAlert, onDayLowAlert }: Props) {
  const prevPriceRef = useRef<number | null>(null);
  const prevAthRef = useRef(data.allTimeHigh);
  const prevDayLowRef = useRef(data.dayLow);

  const checkAlerts = useCallback(() => {
    if (data.price == null) return;
    const price = data.price;
    if (price > prevAthRef.current && prevAthRef.current > 0) onAthAlert();
    if (price < prevDayLowRef.current && prevDayLowRef.current !== Infinity) onDayLowAlert();
    prevAthRef.current = data.allTimeHigh;
    prevDayLowRef.current = data.dayLow;
  }, [data.price, data.allTimeHigh, data.dayLow, onAthAlert, onDayLowAlert]);

  useEffect(() => {
    checkAlerts();
  }, [checkAlerts, data.price, data.allTimeHigh, data.dayLow]);

  const isAth = data.price != null && data.allTimeHigh > 0 && data.price >= data.allTimeHigh;
  const isDayLow = data.price != null && data.dayLow > 0 && data.price <= data.dayLow;

  return (
    <div
      className={`p-4 rounded-lg border ${
        isAth ? "border-emerald-500 bg-emerald-950/30" : isDayLow ? "border-amber-500 bg-amber-950/30" : "border-slate-700 bg-slate-900"
      }`}
    >
      <div className="flex justify-between items-start">
        <div>
          <h3 className="font-semibold text-lg">{data.symbol}</h3>
          {data.error ? (
            <p className="text-red-400 text-sm">{data.error}</p>
          ) : data.price != null ? (
            <p className="text-2xl font-mono text-slate-100">${data.price.toFixed(2)}</p>
          ) : (
            <p className="text-slate-500">—</p>
          )}
          {data.allTimeHigh > 0 && (
            <p className="text-xs text-slate-400 mt-1">ATH: ${data.allTimeHigh.toFixed(2)}</p>
          )}
          {data.dayLow > 0 && data.dayLow !== Infinity && (
            <p className="text-xs text-slate-400">Day low: ${data.dayLow.toFixed(2)}</p>
          )}
        </div>
        <button
          onClick={onRemove}
          className="text-slate-400 hover:text-red-400 text-sm"
          aria-label="Remove"
        >
          Remove
        </button>
      </div>
    </div>
  );
}
