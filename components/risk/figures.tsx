// Interactive figures for the Risk & Decision Analysis series, one per tutorial id.
// Each figure recomputes the same toy model that the tutorial's code uses.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";

const A = "#D97706", S = "#64748B", INK = "#1E293B", TEAL = "#0F766E", RED = "#B91C1C", GRID = "#E2E8F0";

function Slider({ label, value, set, min, max, step, show }: {
  label: string; value: number; set: (v: number) => void; min: number; max: number; step: number; show: string;
}) {
  return (
    <label className="grid grid-cols-[1fr_auto] sm:grid-cols-[15rem_1fr_5rem] gap-x-4 items-center text-sm text-slate-700 min-h-[44px]">
      <span>{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} aria-valuetext={show}
        onChange={(e) => set(+e.target.value)} className="row-start-2 col-span-2 sm:row-start-1 sm:col-span-1 sm:col-start-2 w-full h-8 accent-amber-600" />
      <output className="font-semibold text-right sm:col-start-3">{show}</output>
    </label>
  );
}
const Say = ({ children }: { children: React.ReactNode }) => <p className="mt-4 font-medium text-slate-900" aria-live="polite">{children}</p>;

function Bars({ rows, max, unit = "" }: { rows: [string, number, string?][]; max: number; unit?: string }) {
  return (
    <div className="mt-3 space-y-2 text-sm">
      {rows.map(([name, v, color]) => (
        <div key={name} className="grid grid-cols-[8.5rem_1fr_4rem] sm:grid-cols-[13rem_1fr_5rem] gap-3 items-center">
          <span className="text-slate-700">{name}</span>
          <span><span className="block h-5" style={{ width: `${Math.max(0.5, Math.min(100, (100 * v) / max))}%`, background: color ?? A }} /></span>
          <strong className="text-right">{Math.abs(v) >= 100 ? v.toFixed(0) : v.toFixed(1)}{unit}</strong>
        </div>
      ))}
    </div>
  );
}

// Minimal axes helper. Children get the scale functions.
function Plot({ x, y, xt, yt, xl, yl, label, fx = String, fy = String, children }: {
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
const path = (pts: [number, number][]) => pts.map(([a, b], i) => `${i ? "L" : "M"}${a.toFixed(1)} ${b.toFixed(1)}`).join("");
const span = (a: number, b: number, n = 80) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

function Triplet() {
  const [e, setE] = useState(-2);
  const p = 10 ** e, loss = 1 / p, f = p >= 0.1 ? (p * 100).toFixed(0) : (p * 100).toPrecision(1);
  return <>
    <Slider label="Probability of scenario B" value={e} set={setE} min={-3} max={-0.3} step={0.1} show={`${f}%`} />
    <Bars max={1000} rows={[["A: loss if it happens", 2, S], ["B: loss if it happens", loss, A]]} />
    <Bars max={4} rows={[["A: expected loss", 1, S], ["B: expected loss", 1, A]]} />
    <Say>Both scenarios always score probability × consequence = 1. B now costs {loss.toFixed(0)} when it happens, and A costs 2.</Say>
  </>;
}

function Emv() {
  const [p, setP] = useState(0.18), [c, setC] = useState(60);
  const open = -c * p + 2 * (1 - p), even = 10 / (c + 2);
  return <>
    <Slider label="Probability of an event" value={p} set={setP} min={0} max={0.5} step={0.01} show={`${(p * 100).toFixed(0)}%`} />
    <Slider label="Cost of an outbreak" value={c} set={setC} min={20} max={120} step={5} show={String(c)} />
    <Plot x={[0, 0.5]} y={[-60, 5]} xt={[0, 0.1, 0.2, 0.3, 0.4, 0.5]} yt={[-60, -40, -20, 0]} fx={(v) => `${Math.round(v * 100)}%`} xl="probability of an event" yl="expected value" label="Expected value of closing and keeping open against event probability">
      {(X, Y) => <>
        <line x1={X(0)} x2={X(0.5)} y1={Y(-8)} y2={Y(-8)} stroke={TEAL} strokeWidth="3" />
        <line x1={X(0)} x2={X(0.5)} y1={Y(2)} y2={Y(-c / 2 + 1)} stroke={A} strokeWidth="3" />
        <text x={X(0.5) - 4} y={Y(-8) - 8} textAnchor="end" fill={TEAL}>close</text>
        <text x={X(0.36)} y={Y(-c * 0.36 + 1.28) + 24} textAnchor="end" fill={A}>keep open</text>
        {even <= 0.5 && <line x1={X(even)} x2={X(even)} y1={Y(5)} y2={Y(-60)} stroke={S} strokeDasharray="5 5" />}
        <circle cx={X(p)} cy={Y(open)} r="7" fill={A} /><circle cx={X(p)} cy={Y(-8)} r="7" fill={TEAL} />
      </>}
    </Plot>
    <Say>{open < -8 ? "Close the beach" : "Keep it open"}. The decision flips at a probability of {(even * 100).toFixed(0)}%{Math.abs(p - even) < 0.04 ? ", so this one is close: better evidence is worth having" : ""}.</Say>
  </>;
}

const HHM: Record<string, string[]> = {
  "Point sources": ["Treatment plant bypass", "Industrial discharge", "Marina and vessel waste"],
  "Non-point sources": ["Agricultural runoff", "Urban stormwater", "Treatment plant bypass"],
  "Water and climate": ["Low flushing", "Heavy rainfall", "Sea-level rise"],
  "Monitoring gaps": ["Sparse sampling", "Cloud-cover gaps", "Sensor drift"],
  "Institutions": ["Delayed data sharing", "Permit enforcement gaps", "Industrial discharge"],
};
function Hhm() {
  const [on, setOn] = useState<string[]>(["Point sources", "Water and climate"]);
  const all = [...new Set(Object.values(HHM).flat())];
  const hits = (s: string) => on.filter((v) => HHM[v].includes(s)).length;
  const missed = all.filter((s) => !hits(s)).length;
  return <>
    <div className="flex flex-wrap gap-2">
      {Object.keys(HHM).map((v) => <button key={v} type="button" aria-pressed={on.includes(v)} onClick={() => setOn(on.includes(v) ? on.filter((o) => o !== v) : [...on, v])}
        className={`min-h-[44px] px-4 border font-medium text-sm ${on.includes(v) ? "bg-amber-600 border-amber-600 text-white" : "border-slate-400 text-slate-700"}`}>{v}</button>)}
    </div>
    <ul className="mt-4 grid sm:grid-cols-2 gap-x-6 gap-y-1 text-sm">
      {all.map((s) => <li key={s} className={hits(s) ? "text-slate-900 font-medium" : "text-slate-500"}>{hits(s) > 1 ? "Found twice: " : hits(s) ? "Found: " : "Missed: "}{s}</li>)}
    </ul>
    <Say>{on.length} of 5 viewpoints find {all.length - missed} of the {all.length} listed scenarios. {missed ? `${missed} would never reach the analysis.` : "Nothing on this list is missed, but the list itself may still be incomplete."}</Say>
  </>;
}

function Pareto() {
  const [t, setT] = useState(0.77);
  const cost = (v: number) => 100 * v ** 1.5, risk = (v: number) => 0.9 * (1 - v) ** 2 + 0.02;
  const ratio = (150 * Math.sqrt(t)) / (1.8 * (1 - t)), P = span(0, 1).map((v) => [cost(v), risk(v)] as [number, number]);
  return <>
    <Slider label="Treatment level" value={t} set={setT} min={0.02} max={0.98} step={0.01} show={t.toFixed(2)} />
    <Plot x={[0, 100]} y={[0, 1]} xt={[0, 25, 50, 75, 100]} yt={[0, 0.25, 0.5, 0.75, 1]} xl="cost" yl="residual risk" label="Noninferior frontier of cost and risk">
      {(X, Y) => <>
        <path d={`${path(P.map(([a, b]) => [X(a), Y(b)]))}L${X(100)} ${Y(1)}L${X(0)} ${Y(1)}Z`} fill="#F1F5F9" />
        <path d={path(P.map(([a, b]) => [X(a), Y(b)]))} fill="none" stroke={A} strokeWidth="4" />
        <text x={X(62)} y={Y(0.62)} textAnchor="middle" fill={S}>dominated options</text>
        <text x={X(3)} y={Y(0.06)} fill={S}>not achievable</text>
        <circle cx={X(cost(t))} cy={Y(risk(t))} r="8" fill={INK} />
      </>}
    </Plot>
    <Say>Cost {cost(t).toFixed(0)}, risk {risk(t).toFixed(2)}. From here, the next unit of risk reduction costs {ratio >= 1000 ? ratio.toPrecision(2) : ratio.toFixed(0)}. {ratio < 316 ? "This decision-maker accepts up to 316, so treat more." : ratio > 360 ? "That is above the 316 this decision-maker accepts, so treat less." : "That is about the 316 this decision-maker accepts: the best compromise."}</Say>
  </>;
}

function Sens() {
  const [k, setK] = useState(0.3), [q, setQ] = useState(50), [t, setT] = useState(5);
  const f = (d: number) => q * d * Math.exp(-k * d);
  return <>
    <Slider label="Decay rate, per day" value={k} set={setK} min={0.1} max={0.6} step={0.01} show={k.toFixed(2)} />
    <Slider label="Discharge, kg/day" value={q} set={setQ} min={20} max={80} step={1} show={String(q)} />
    <Slider label="Flushing time, days" value={t} set={setT} min={2} max={12} step={0.5} show={t.toFixed(1)} />
    <Plot x={[2, 12]} y={[0, 300]} xt={[2, 4, 6, 8, 10, 12]} yt={[0, 100, 200, 300]} xl="flushing time, days" yl="contamination" label="Contamination against flushing time">
      {(X, Y) => <><path d={path(span(2, 12).map((d) => [X(d), Y(f(d))]))} fill="none" stroke={A} strokeWidth="4" /><circle cx={X(t)} cy={Y(f(t))} r="8" fill={INK} /></>}
    </Plot>
    <Say>Output {f(t).toFixed(0)}. At this decay rate, a longer flushing time makes things {t < 1 / k ? "worse" : "better"} (the peak is at {(1 / k).toFixed(1)} days). The effect of one parameter depends on another, which is an interaction.</Say>
  </>;
}

const REG: [string, number, number][] = [["Treatment plant bypass", 3, 5], ["Industrial discharge", 2, 4], ["Marina and vessel waste", 2, 2], ["Agricultural runoff", 4, 3], ["Urban stormwater", 4, 3], ["Low flushing", 3, 3], ["Heavy rainfall", 4, 3], ["Sea-level rise", 2, 4], ["Sparse sampling", 3, 3], ["Cloud-cover gaps", 3, 2], ["Sensor drift", 2, 2], ["Delayed data sharing", 3, 3], ["Permit enforcement gaps", 2, 3]];
function Rfrm() {
  const [rule, setRule] = useState<"both" | "product">("both"), [bar, setBar] = useState(3);
  const cut = rule === "both" ? bar : bar * 4 - 2;
  const keep = ([, l, c]: [string, number, number]) => (rule === "both" ? l >= bar && c >= bar : l * c >= cut);
  const severe = REG.filter((r) => !keep(r) && r[2] >= 4).map((r) => r[0]);
  return <>
    <div className="flex flex-wrap gap-2 mb-2">
      {([["both", "Minimum on both"], ["product", "Product of scores"]] as const).map(([v, n]) => <button key={v} type="button" aria-pressed={rule === v} onClick={() => setRule(v)}
        className={`min-h-[44px] px-4 border font-medium text-sm ${rule === v ? "bg-amber-600 border-amber-600 text-white" : "border-slate-400 text-slate-700"}`}>{n}</button>)}
    </div>
    <Slider label={rule === "both" ? "Minimum score" : "Minimum product"} value={bar} set={setBar} min={2} max={4} step={1} show={String(cut)} />
    <div className="grid grid-cols-[1.5rem_repeat(5,minmax(0,1fr))] gap-1 mt-3 text-xs text-center" role="img" aria-label="Likelihood and consequence matrix with the number of scenarios kept in each cell">
      {[5, 4, 3, 2, 1].map((c) => <React.Fragment key={c}><span className="self-center text-slate-600">{c}</span>
        {[1, 2, 3, 4, 5].map((l) => { const here = REG.filter((r) => r[1] === l && r[2] === c), k = keep(["", l, c]);
          return <span key={l} className={`h-12 flex items-center justify-center text-base font-bold ${k ? "bg-amber-200 text-amber-950" : "bg-slate-100 text-slate-500"}`}>{here.length || ""}</span>; })}</React.Fragment>)}
      <span />{[1, 2, 3, 4, 5].map((l) => <span key={l} className="text-slate-600">{l}</span>)}
    </div>
    <p className="text-sm text-slate-600 mt-2">Rows are consequence, columns are likelihood. Numbers count the scenarios in a cell, and shaded cells are kept.</p>
    <Say>{REG.filter(keep).length} of 13 kept. {severe.length ? `Severe but cut: ${severe.join(", ")}. Phase VII has to look at these again.` : "No severe scenario is cut."}</Say>
  </>;
}

const pdfLn = (x: number, m: number, s: number) => Math.exp(-(((Math.log(x) - m) / s) ** 2) / 2) / (x * s * Math.sqrt(2 * Math.PI));
function useTails() {
  return useMemo(() => {
    // Integrate both damage densities on a log grid, from the top down.
    const n = 6000, l0 = -2, h = 11 / n, make = (d: (x: number) => number) => {
      let p = 0, m = 0; const out: { x: number; p: number; f4: number }[] = [];
      for (let i = n; i >= 0; i--) { const x = Math.exp(l0 + i * h), w = d(x) * x * h; p += w; m += w * x; out.push({ x, p, f4: p > 0 ? m / p : x }); }
      return out;
    };
    return { a: make((x) => pdfLn(x, 1.95, 0.6)), b: make((x) => 0.995 * pdfLn(x, 1.85, 0.4) + 0.005 * pdfLn(x, 5.5, 0.5)) };
  }, []);
}
function Pmrm() {
  const [e, setE] = useState(-1.3), { a, b } = useTails(), tail = 10 ** e;
  const at = (d: typeof a) => d.find((q) => q.p >= tail)!, qa = at(a), qb = at(b);
  const line = (d: typeof a, X: (v: number) => number, Y: (v: number) => number) => path(d.filter((q, i) => i % 20 === 0 && q.p > 1e-4 && q.x >= 1).map((q) => [X(Math.log10(q.x)), Y(Math.log10(q.p))]));
  const lab = (v: number) => (v >= 0 ? "100%" : v === -1 ? "10%" : v === -2 ? "1%" : v === -3 ? "0.1%" : "0.01%");
  return <>
    <Slider label="Extreme means the worst" value={e} set={setE} min={-2.6} max={-0.5} step={0.1} show={`${(tail * 100).toPrecision(2)}%`} />
    <Plot x={[0, 3]} y={[-4, 0]} xt={[0, 1, 2, 3]} yt={[-4, -3, -2, -1, 0]} fx={(v) => String(10 ** v)} fy={lab} xl="annual damage" yl="chance of exceeding it" label="Exceedance curves of two policies">
      {(X, Y) => <>
        <rect x={X(0)} width={X(3) - X(0)} y={Y(e)} height={268 - Y(e)} fill="#FEF3C7" /><text x={X(0) + 8} y={260} fill={S}>extreme regime</text>
        <path d={line(a, X, Y)} fill="none" stroke={TEAL} strokeWidth="4" /><path d={line(b, X, Y)} fill="none" stroke={A} strokeWidth="4" />
        <text x={X(1.68)} y={Y(-3.5)} textAnchor="end" fill={TEAL}>Policy A</text><text x={X(2.95)} y={Y(-1.95)} textAnchor="end" fill={A}>Policy B</text>
      </>}
    </Plot>
    <Bars max={400} rows={[["A: average, f5", a[a.length - 1].f4, S], ["B: average, f5", b[b.length - 1].f4, S], ["A: extreme, f4", qa.f4, TEAL], ["B: extreme, f4", qb.f4, A]]} />
    <Say>The averages are almost equal. In the worst {(tail * 100).toPrecision(2)}% of years, B costs {(qb.f4 / qa.f4).toFixed(1)} times as much as A.</Say>
  </>;
}

function Modt() {
  const [fee, setFee] = useState(3), [m, setM] = useState(0), p = 0.18;
  const pts: [string, number, number, string][] = [["Always closed", 8, 0.5, TEAL], ["Always open", 1.06, 4.42, S], ["Monitor", fee + p * (m * 15 + (1 - m) * 8) - (1 - p) * 2, p * (m * 20 + (1 - m) * 0.5) + (1 - p), A]];
  const by = pts.slice(0, 2).find((q) => q[1] <= pts[2][1] && q[2] <= pts[2][2]);
  return <>
    <Slider label="Cost of monitoring" value={fee} set={setFee} min={0} max={12} step={0.2} show={fee.toFixed(1)} />
    <Slider label="Events the system misses" value={m} set={setM} min={0} max={1} step={0.05} show={`${Math.round(m * 100)}%`} />
    <Plot x={[0, 14]} y={[0, 5]} xt={[0, 2, 4, 6, 8, 10, 12, 14]} yt={[0, 1, 2, 3, 4, 5]} xl="expected cost" yl="expected health risk" label="Cost and risk of three strategies">
      {(X, Y) => <>{pts.map(([n, c, r, col]) => <g key={n}>
        <circle cx={X(c)} cy={Y(r)} r="9" fill={n === "Monitor" && by ? "#fff" : col} stroke={col} strokeWidth="3" />
        <text x={X(c) + (n === "Always closed" ? 0 : c > 9 ? -15 : 15)} y={Y(r) + (n === "Always closed" ? -16 : -8)} textAnchor={n === "Always closed" ? "middle" : c > 9 ? "end" : "start"} fill={col}>{n}</text></g>)}</>}
    </Plot>
    <Say>{by ? `Monitoring is dominated: "${by[0]}" is at least as good on both cost and risk.` : "All three strategies are noninferior. Monitoring adds an option that did not exist without the information."}</Say>
  </>;
}

function Mriam() {
  const [p2, setP2] = useState(0.3), [w, setW] = useState(1.4), p = 0.18;
  const rows = [["Event, then event", p * p2, 20 + 20 * w], ["Event, then none", p * (1 - p2), 20 + 3], ["None, then event", (1 - p) * p, 21], ["None, then none", (1 - p) ** 2, 2]] as [string, number, number][];
  return <>
    <Slider label="Chance of an event after an event" value={p2} set={setP2} min={0.18} max={0.8} step={0.01} show={`${Math.round(p2 * 100)}%`} />
    <Slider label="Second event is worse by" value={w} set={setW} min={1} max={3} step={0.1} show={`${w.toFixed(1)}×`} />
    <p className="mt-4 text-sm font-semibold text-slate-900">Probability of each two-year path</p>
    <Bars max={80} unit="%" rows={rows.map(([n, q]) => [n, q * 100, n === "Event, then event" ? RED : S])} />
    <p className="mt-4 text-sm font-semibold text-slate-900">Total risk on that path</p>
    <Bars max={80} rows={rows.map(([n, , r]) => [n, r, n === "Event, then event" ? RED : S])} />
    <Say>Two bad years: {(p * p2 * 100).toFixed(1)}% likely with a total risk of {(20 + 20 * w).toFixed(0)}. If the years were independent and equal, it would be 3.2% and 40.</Say>
  </>;
}

function Gpd() {
  const [xi, setXi] = useState(-0.05);
  const u = 18.86, sig = 5.74, T = 44.9, f4 = T + (sig + xi * (T - u)) / (1 - xi);
  const surv = (x: number) => { const z = 1 + (xi * (x - u)) / sig; return Math.abs(xi) < 1e-6 ? 0.05 * Math.exp(-(x - u) / sig) : z <= 0 ? 0 : 0.05 * z ** (-1 / xi); };
  const { a } = useTails(), xs = span(u, 100, 120);
  return <>
    <Slider label="GPD shape" value={xi} set={setXi} min={-0.15} max={0.3} step={0.01} show={xi.toFixed(2)} />
    <Plot x={[18, 100]} y={[-5, -1]} xt={[20, 40, 60, 80, 100]} yt={[-5, -4, -3, -2, -1]} fy={(v) => `${+(100 * 10 ** v).toPrecision(1)}%`} xl="damage" yl="chance of exceeding it" label="Fitted and true tails beyond the largest observation">
      {(X, Y) => <>
        <rect x={X(44.2)} width={X(100) - X(44.2)} y={32} height={236} fill="#FEF3C7" /><text x={X(99)} y={50} textAnchor="end" fill={S}>never observed</text>
        <path d={path(a.filter((q, i) => i % 8 === 0 && q.x >= u && q.x <= 100 && q.p > 1e-5).map((q) => [X(q.x), Y(Math.log10(q.p))]))} fill="none" stroke={S} strokeWidth="3" strokeDasharray="6 5" />
        <path d={path(xs.filter((x) => surv(x) > 1e-5).map((x) => [X(x), Y(Math.log10(surv(x)))]))} fill="none" stroke={A} strokeWidth="4" />
        <text x={X(20)} y={Y(-4.6)} fill={S}>dashed: true</text>
      </>}
    </Plot>
    <Say>Extrapolated f4 is {f4.toFixed(1)}. The true value is 53.7. Inside the data these curves look alike, and beyond the data the shape decides the answer.</Say>
  </>;
}

const PR: [string, string, [string, string][]][] = [
  ["Holistic", "Study the whole system, not one component.", [["01", "systems-risk-analysis"]]],
  ["Integrated process", "Identify, filter, model, decide and communicate as one chain.", [["06", "risk-filtering-ranking-management"]]],
  ["Models and states", "Every risk number comes from a model with stated assumptions.", [["01", "systems-risk-analysis"], ["05", "uncertainty-sensitivity-analysis"]]],
  ["Several models", "One perspective will miss a category of risk.", [["03", "hierarchical-holographic-modeling"]]],
  ["Subsystem links", "One failure becomes the next subsystem's starting point.", [["09", "multiobjective-risk-impact-analysis"]]],
  ["Competing objectives", "Show the trade-off instead of hiding it in one score.", [["04", "multiobjective-tradeoff"], ["08", "multiobjective-decision-trees"]]],
  ["Two uncertainties", "Better data shrinks one kind and not the other.", [["05", "uncertainty-sensitivity-analysis"]]],
  ["Extreme events", "Report the tail next to the average.", [["07", "extreme-events-pmrm"], ["10", "statistics-of-extremes-pmrm"]]],
  ["Time frame", "Say when, and what happens next.", [["09", "multiobjective-risk-impact-analysis"]]],
  ["Sustained", "Collect data, measure progress, revise.", [["06", "risk-filtering-ranking-management"]]],
];
function Principles() {
  const [s, setS] = useState<number[]>(PR.map(() => 1)), low = Math.min(...s), i = s.indexOf(low);
  return <>
    <p className="text-sm text-slate-700 mb-3">Think of a risk study you know. Score each principle from 0 (ignored) to 3 (done and documented).</p>
    <ul className="divide-y divide-slate-200">
      {PR.map(([n, d], k) => <li key={n} className="py-2 sm:flex justify-between items-center gap-4">
        <span className="text-sm"><strong>{n}.</strong> {d}</span>
        <span className="flex gap-1 mt-2 sm:mt-0 shrink-0" role="group" aria-label={`Score for ${n}`}>
          {[0, 1, 2, 3].map((v) => <button key={v} type="button" aria-pressed={s[k] === v} onClick={() => setS(s.map((o, j) => (j === k ? v : o)))}
            className={`w-11 h-11 border font-semibold ${s[k] === v ? "bg-amber-600 border-amber-600 text-white" : "border-slate-300 text-slate-600"}`}>{v}</button>)}
        </span></li>)}
    </ul>
    <Say>Total {s.reduce((a, b) => a + b, 0)} of 30. Start with "{PR[i][0]}": {PR[i][2].map(([n, id], k) => <React.Fragment key={id}>{k ? " and " : ""}<Link className="text-amber-700 underline" to={`/tutorial/${id}`}>Tutorial {n}</Link></React.Fragment>)}.</Say>
  </>;
}

export const FIGURES: Record<string, { title: string; Figure: React.ComponentType }> = {
  "systems-risk-analysis": { title: "Same score, very different risk", Figure: Triplet },
  "decision-analysis": { title: "Find where the decision flips", Figure: Emv },
  "hierarchical-holographic-modeling": { title: "Turn viewpoints on and off", Figure: Hhm },
  "multiobjective-tradeoff": { title: "Walk along the frontier", Figure: Pareto },
  "uncertainty-sensitivity-analysis": { title: "Watch one parameter change another's effect", Figure: Sens },
  "risk-filtering-ranking-management": { title: "Change the filter, change the list", Figure: Rfrm },
  "extreme-events-pmrm": { title: "Move the boundary of \"extreme\"", Figure: Pmrm },
  "multiobjective-decision-trees": { title: "Price the information", Figure: Modt },
  "multiobjective-risk-impact-analysis": { title: "Let the first event make the second worse", Figure: Mriam },
  "statistics-of-extremes-pmrm": { title: "Extrapolate past the last observation", Figure: Gpd },
  "systems-based-guiding-principles": { title: "Audit a study with the ten principles", Figure: Principles },
};
