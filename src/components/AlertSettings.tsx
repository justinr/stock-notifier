"use client";

import { useState, useEffect } from "react";

const STORAGE_ATH = "alertSoundATH";
const STORAGE_DAY_LOW = "alertSoundDayLow";

type Props = {
  onAthUrlChange: (url: string) => void;
  onDayLowUrlChange: (url: string) => void;
};

export function AlertSettings({ onAthUrlChange, onDayLowUrlChange }: Props) {
  const [athUrl, setAthUrl] = useState("");
  const [dayLowUrl, setDayLowUrl] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const ath = typeof window !== "undefined" ? localStorage.getItem(STORAGE_ATH) : null;
    const dayLow = typeof window !== "undefined" ? localStorage.getItem(STORAGE_DAY_LOW) : null;
    const a = ath ?? "";
    const d = dayLow ?? "";
    setAthUrl(a);
    setDayLowUrl(d);
    onAthUrlChange(a);
    onDayLowUrlChange(d);
  }, [onAthUrlChange, onDayLowUrlChange]);

  function save() {
    localStorage.setItem(STORAGE_ATH, athUrl);
    localStorage.setItem(STORAGE_DAY_LOW, dayLowUrl);
    onAthUrlChange(athUrl);
    onDayLowUrlChange(dayLowUrl);
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="text-slate-400 hover:text-slate-200 text-sm"
      >
        Alert sounds
      </button>
      {open && (
        <div className="absolute right-0 top-8 w-80 p-4 rounded-lg border border-slate-700 bg-slate-900 z-10 shadow-xl">
          <h4 className="font-medium mb-3">Customize alert sounds</h4>
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">All-time high (URL or leave empty for default)</label>
              <input
                type="text"
                value={athUrl}
                onChange={(e) => setAthUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 rounded bg-slate-800 border border-slate-700 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Day&apos;s new low (URL or leave empty for default)</label>
              <input
                type="text"
                value={dayLowUrl}
                onChange={(e) => setDayLowUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 rounded bg-slate-800 border border-slate-700 text-sm"
              />
            </div>
            <button
              onClick={() => {
                save();
                setOpen(false);
              }}
              className="w-full py-2 rounded bg-emerald-600 hover:bg-emerald-500 text-sm font-medium"
            >
              Save
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
