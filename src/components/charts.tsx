"use client";

interface ChartDatum {
  label?: string;
  day?: string;
  value: number;
}

export function WeeklyUsageChart({ data }: { data: ChartDatum[] }) {
  const max = Math.max(...data.map((item) => item.value), 1);
  return (
    <div className="grid grid-cols-7 gap-3">
      {data.map((item) => (
        <div key={item.day} className="flex flex-col items-center gap-3">
          <div className="flex h-40 w-full items-end rounded-[20px] bg-slate-950/55 p-2">
            <div
              className="w-full rounded-[14px] bg-gradient-to-t from-cyan-500 via-sky-400 to-indigo-300 transition-all duration-500"
              style={{ height: `${Math.max((item.value / max) * 100, 12)}%` }}
            />
          </div>
          <div className="text-xs uppercase tracking-[0.2em] text-slate-400">{item.day}</div>
        </div>
      ))}
    </div>
  );
}

export function DistributionChart({ data }: { data: ChartDatum[] }) {
  const total = data.reduce((sum, item) => sum + item.value, 0) || 1;
  const colors = ["#67e8f9", "#38bdf8", "#818cf8", "#34d399", "#f59e0b", "#fb7185"];
  return (
    <div className="space-y-4">
      <div className="flex h-5 overflow-hidden rounded-full bg-slate-950/60">
        {data.map((item, index) => (
          <div
            key={item.label}
            style={{ width: `${(item.value / total) * 100}%`, background: colors[index % colors.length] }}
          />
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {data.map((item, index) => (
          <div key={item.label} className="flex items-center justify-between rounded-2xl border border-white/8 bg-slate-950/45 px-4 py-3">
            <div className="flex items-center gap-3">
              <span className="h-3 w-3 rounded-full" style={{ background: colors[index % colors.length] }} />
              <span className="text-sm text-slate-200">{item.label}</span>
            </div>
            <span className="text-sm font-medium text-white">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SeverityChart({ data }: { data: ChartDatum[] }) {
  const colors: Record<string, string> = { High: "bg-rose-400", Medium: "bg-amber-300", Low: "bg-emerald-300" };
  const max = Math.max(...data.map((item) => item.value), 1);
  return (
    <div className="space-y-4">
      {data.map((item) => (
        <div key={item.label} className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-200">{item.label}</span>
            <span className="text-slate-400">{item.value}</span>
          </div>
          <div className="h-3 rounded-full bg-slate-950/55">
            <div
              className={`h-3 rounded-full ${colors[item.label || "Low"]}`}
              style={{ width: `${Math.max((item.value / max) * 100, 10)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
