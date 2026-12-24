// Building blocks for the interactive figures of the tutorial series.
// Accent colours come from CSS variables that SeriesTutorial sets for each series.
import React, { useEffect, useRef, useState } from "react";

export const ACCENT = "var(--a600)", S = "#64748B", INK = "#1E293B", TEAL = "#0F766E", RED = "#B91C1C", GRID = "#E2E8F0";
export const tab = (on: boolean) => `min-h-[44px] px-4 border font-medium text-sm ${on ? "bg-[color:var(--a600)] border-[color:var(--a600)] text-white" : "border-slate-400 text-slate-700"}`;

export function Slider({ label, value, set, min, max, step, show }: {
  label: string; value: number; set: (v: number) => void; min: number; max: number; step: number; show: string;
}) {
  return (
    <label className="grid grid-cols-[1fr_auto] sm:grid-cols-[15rem_1fr_5rem] gap-x-4 items-center text-sm text-slate-700 min-h-[44px]">
      <span>{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} aria-valuetext={show}
        onChange={(e) => set(+e.target.value)} className="row-start-2 col-span-2 sm:row-start-1 sm:col-span-1 sm:col-start-2 w-full h-8 accent-[color:var(--a600)]" />
      <output className="font-semibold text-right sm:col-start-3">{show}</output>
    </label>
  );
}
export const Say = ({ children }: { children: React.ReactNode }) => <p className="mt-4 font-medium text-slate-900" aria-live="polite">{children}</p>;

export function Bars({ rows, max, unit = "" }: { rows: [string, number, string?][]; max: number; unit?: string }) {
  return (
    <div className="mt-3 space-y-2 text-sm">
      {rows.map(([name, v, color]) => (
        <div key={name} className="grid grid-cols-[8.5rem_1fr_4rem] sm:grid-cols-[13rem_1fr_5rem] gap-3 items-center">
          <span className="text-slate-700">{name}</span>
          <span><span className="block h-5" style={{ width: `${Math.max(0.5, Math.min(100, (100 * v) / max))}%`, background: color ?? ACCENT }} /></span>
          <strong className="text-right">{Math.abs(v) >= 100 ? v.toFixed(0) : v.toFixed(1)}{unit}</strong>
        </div>
      ))}
    </div>
  );
}

// Minimal axes helper. Children get the scale functions.
export function Plot({ x, y, xt, yt, xl, yl, label, fx = String, fy = String, children }: {
  x: [number, number]; y: [number, number]; xt: number[]; yt: number[]; xl: string; yl: string; label: string;
  fx?: (v: number) => string; fy?: (v: number) => string;
  children: (X: (v: number) => number, Y: (v: number) => number) => React.ReactNode;
}) {
  // Draw at the real width, so that text keeps its size on phones.
  const ref = useRef<SVGSVGElement>(null), [W, setW] = useState(600);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(Math.max(240, Math.round(e.contentRect.width))));
    if (ref.current) ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  const ticks = W < 420 && xt.length > 5 ? xt.filter((_, i) => i % 2 === 0) : xt;
  const X = (v: number) => 60 + ((v - x[0]) / (x[1] - x[0])) * (W - 80);
  const Y = (v: number) => 268 - ((v - y[0]) / (y[1] - y[0])) * 236;
  return (
    <svg ref={ref} viewBox={`0 0 ${W} 316`} height="316" className="block w-full mt-3" role="img" aria-label={label} fontSize="14" fill={INK}>
      {yt.map((v) => <g key={v}><line x1="60" x2={W - 20} y1={Y(v)} y2={Y(v)} stroke={GRID} /><text x="54" y={Y(v) + 5} textAnchor="end">{fy(v)}</text></g>)}
      {ticks.map((v) => <text key={v} x={X(v)} y="288" textAnchor="middle">{fx(v)}</text>)}
      <text x={W - 20} y="310" textAnchor="end" fill={S}>{xl}</text><text x="4" y="16" fill={S}>{yl}</text>
      {children(X, Y)}
    </svg>
  );
}
export const path = (pts: [number, number][]) => pts.map(([a, b], i) => `${i ? "L" : "M"}${a.toFixed(1)} ${b.toFixed(1)}`).join("");
export const span = (a: number, b: number, n = 80) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
