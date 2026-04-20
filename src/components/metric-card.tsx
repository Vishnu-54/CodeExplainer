"use client";

import { useEffect, useState } from "react";

interface MetricCardProps {
  label: string;
  value: string;
  trend: string;
  helper: string;
}

export function MetricCard({ label, value, trend, helper }: MetricCardProps) {
  const [display, setDisplay] = useState("0");
  const numeric = Number.parseFloat(value);
  const isNumeric = Number.isFinite(numeric);

  useEffect(() => {
    if (!isNumeric) {
      return;
    }

    let frame = 0;
    const totalFrames = 24;
    const timer = setInterval(() => {
      frame += 1;
      const current = (numeric * frame) / totalFrames;
      setDisplay(value.includes("%") ? `${Math.round(current)}%` : value.includes("h") ? `${current.toFixed(1)}h` : `${Math.round(current)}`);
      if (frame >= totalFrames) {
        clearInterval(timer);
      }
    }, 22);

    return () => clearInterval(timer);
  }, [isNumeric, numeric, value]);

  return (
    <div className="rounded-[24px] border border-white/10 bg-slate-950/55 p-5 transition duration-300 hover:-translate-y-1 hover:border-cyan-300/25">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-slate-300">{label}</p>
        <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-xs font-medium text-emerald-200">
          {trend}
        </span>
      </div>
      <div className="mt-4 text-3xl font-semibold tracking-tight text-white">{isNumeric ? display : value}</div>
      <p className="mt-2 text-sm text-slate-400">{helper}</p>
    </div>
  );
}
