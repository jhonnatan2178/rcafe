// Interactive figures for the Time Series & Remote Sensing series, one per tutorial id.
import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ACCENT as A, Bars, INK, Plot, RED, S, Say, Slider, path, span, tab } from "../series/kit";
import type { Figures } from "../series/SeriesTutorial";
import { CO2, NILE, SST } from "./data";

const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
const sd = (v: number[]) => { const m = mean(v); return Math.sqrt(mean(v.map((x) => (x - m) ** 2))); };
const corr = (a: number[], b: number[]) => { const x = mean(a), y = mean(b); return mean(a.map((v, i) => (v - x) * (b[i] - y))) / (sd(a) * sd(b)); };
// Repeatable random numbers, so that a figure only changes when the reader changes something.
function random(seed: number) {
  let s = seed * 2654435761 >>> 0;
  const u = () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return { u, n: () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u()) };
}
const line = (v: number[], X: (n: number) => number, Y: (n: number) => number, x0 = 0, dx = 1) => path(v.map((y, i) => [X(x0 + i * dx), Y(y)]));

function Sampling() {
  const [step, setStep] = useState(8), [cloud, setCloud] = useState(55), [link, setLink] = useState(35);
  const f = (d: number) => 0.55 + 0.2 * Math.cos((2 * Math.PI * (d - 150)) / 365);
  const r = random(7), pts: [number, number][] = [];
  for (let d = 0; d < 1095; d += 2) { const a = r.u(), b = r.n(); if (d % step === 0 && a > (cloud + link * (f(d) - 0.55) * 5) / 100) pts.push([d, f(d) + 0.03 * b]); }
  const m = pts.length ? mean(pts.map((p) => p[1])) : NaN, gap = Math.max(...pts.map((p, i) => p[0] - (i ? pts[i - 1][0] : 0)), 0);
  return <>
    <Slider label="Days between passes" value={step} set={setStep} min={2} max={32} step={2} show={`${step}`} />
    <Slider label="Cloudy images on average" value={cloud} set={setCloud} min={0} max={80} step={5} show={`${cloud}%`} />
    <Slider label="Extra cloud in the green season" value={link} set={setLink} min={0} max={45} step={5} show={`${link} pts`} />
    <Plot x={[0, 1095]} y={[0.2, 0.9]} xt={[0, 365, 730, 1095]} yt={[0.2, 0.4, 0.6, 0.8]} fx={(v) => `year ${v / 365}`} xl="" yl="NDVI" label="True NDVI and the clear satellite images">
      {(X, Y) => <><path d={path(span(0, 1095, 160).map((d) => [X(d), Y(f(d))]))} fill="none" stroke="#94A3B8" strokeWidth="2" />
        {pts.map(([d, v]) => <circle key={d} cx={X(d)} cy={Y(v)} r="4" fill={A} />)}
        <line x1={X(0)} x2={X(1095)} y1={Y(0.55)} y2={Y(0.55)} stroke={INK} strokeDasharray="6 5" /><line x1={X(0)} x2={X(1095)} y1={Y(m || 0.55)} y2={Y(m || 0.55)} stroke={A} strokeWidth="3" /></>}
    </Plot>
    <Say>{pts.length < 2 ? "Almost nothing left. No method can repair this." : `${pts.length} clear images, longest gap ${gap} days. True mean 0.55 (dashed), mean of the images ${m.toFixed(2)}. ${Math.abs(m - 0.55) > 0.02 ? "The clouds chose which months you saw." : "The bias is small here."}`}</Say>
  </>;
}

function Decompose() {
  const [p, setP] = useState(12), [view, setView] = useState("record");
  const { trend, season, rest } = useMemo(() => {
    const n = CO2.length, h = Math.floor(p / 2);
    const trend = CO2.map((_, i) => { if (i < h || i >= n - h) return NaN; let s = 0; for (let k = -h; k <= h; k++) s += CO2[i + k] * (p % 2 === 0 && Math.abs(k) === h ? 0.5 : 1); return s / p; });
    const ph = Array.from({ length: p }, (_, k) => mean(CO2.map((v, i) => v - trend[i]).filter((v, i) => i % p === k && !isNaN(v)))), c = mean(ph);
    const season = CO2.map((_, i) => ph[i % p] - c);
    return { trend, season, rest: CO2.map((v, i) => v - trend[i] - season[i]) };
  }, [p]);
  const cut = (v: number[]) => v.slice(12, -12), show = { record: CO2, trend, season, remainder: rest }[view]!;
  const big = view === "record" || view === "trend";
  return <>
    <div className="flex flex-wrap gap-2 mb-2">{["record", "trend", "season", "remainder"].map((v) => <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={tab(view === v)}>{v[0].toUpperCase() + v.slice(1)}</button>)}</div>
    <Slider label="Assumed season, in months" value={p} set={setP} min={9} max={15} step={1} show={String(p)} />
    <Plot x={[1959.2, 2001]} y={big ? [310, 375] : [-5, 5]} xt={[1960, 1970, 1980, 1990, 2000]} yt={big ? [320, 340, 360] : [-4, -2, 0, 2, 4]} xl="" yl="CO₂, ppm" label={`CO2 at Mauna Loa: ${view}`}>
      {(X, Y) => <path d={line(cut(show), X, Y, 1959.2, 1 / 12)} fill="none" stroke={A} strokeWidth="1.8" />}
    </Plot>
    <Say>With a season of {p} months, the remainder has a spread of {sd(cut(rest)).toFixed(2)} ppm. {p === 12 ? "This is the right period: almost nothing is left over." : "The yearly cycle leaked into the remainder. Look at it: a remainder with a pattern means a wrong model."}</Say>
  </>;
}

function Memory() {
  const [k, setK] = useState(1), a = SST.slice(0, SST.length - k), b = SST.slice(k), r = corr(a, b);
  return <>
    <Slider label="Months apart" value={k} set={setK} min={1} max={18} step={1} show={String(k)} />
    <Plot x={[-3, 5]} y={[-3, 5]} xt={[-2, 0, 2, 4]} yt={[-2, 0, 2, 4]} xl="anomaly this month, °C" yl={`anomaly ${k} month${k > 1 ? "s" : ""} later, °C`} label="Sea temperature anomaly against its own later value">
      {(X, Y) => <>{a.map((v, i) => <circle key={i} cx={X(v)} cy={Y(b[i])} r="2.6" fill={A} fillOpacity="0.45" />)}</>}
    </Plot>
    <Say>Correlation {r.toFixed(2)}. {r > 0.6 ? "This month almost tells you the later one, so the second value adds little new information." : r > 0.2 ? "The memory is fading." : "The memory is gone: values this far apart count as separate evidence."} Over the whole record, 732 months are worth about 72 independent ones.</Say>
  </>;
}

function Trend() {
  const [w, setW] = useState(2), [s, setS] = useState(20), [phi, setPhi] = useState(0.4);
  const years = (t: number) => ((3.3 * s) / t * Math.sqrt((1 + phi) / (1 - phi))) ** (2 / 3), y = years(w);
  return <>
    <Slider label="Real change per year, NDVI" value={w} set={setW} min={0.5} max={10} step={0.5} show={(w / 1000).toFixed(4)} />
    <Slider label="Monthly noise, NDVI" value={s} set={setS} min={5} max={60} step={5} show={(s / 1000).toFixed(3)} />
    <Slider label="Memory from month to month" value={phi} set={setPhi} min={0} max={0.9} step={0.05} show={phi.toFixed(2)} />
    <Plot x={[0.5, 10]} y={[0, 60]} xt={[1, 2, 4, 6, 8, 10]} yt={[0, 10, 20, 30, 40, 50, 60]} fx={(v) => (v / 1000).toFixed(3)} xl="change per year" yl="years needed" label="Years needed to detect a trend">
      {(X, Y) => <><rect x={X(0.5)} width={X(10) - X(0.5)} y={Y(13)} height={Y(0) - Y(13)} fill="#E0F2FE" /><text x={X(10) - 6} y={Y(1.5)} textAnchor="end" fill={S}>Landsat 8 record</text>
        <path d={path(span(0.5, 10).filter((v) => years(v) <= 60).map((v) => [X(v), Y(years(v))]))} fill="none" stroke={A} strokeWidth="4" />{y <= 60 && <circle cx={X(w)} cy={Y(y)} r="8" fill={INK} />}</>}
    </Plot>
    <Say>You need about {y.toFixed(0)} years of monthly data for a 90% chance of detecting this trend. {y > 42 ? "That is longer than the Landsat record at 30 m, which began in 1982." : y > 13 ? "Landsat 8 alone (since 2013) is not enough." : "Landsat 8 alone can show it."}</Say>
  </>;
}

function Break() {
  const [year, setYear] = useState(1920), k = year - 1870, a = NILE.slice(0, k), b = NILE.slice(k);
  const err = (n: number) => { const p = NILE.slice(0, n), q = NILE.slice(n), mp = mean(p), mq = mean(q); return Math.sqrt((p.reduce((s, v) => s + (v - mp) ** 2, 0) + q.reduce((s, v) => s + (v - mq) ** 2, 0)) / 100); };
  const fit = useMemo(() => { const x = NILE.map((_, i) => i), s = corr(x, NILE) * sd(NILE) / sd(x), c = mean(NILE) - s * mean(x); return { s, c, e: Math.sqrt(mean(NILE.map((v, i) => (v - c - s * i) ** 2))) }; }, []);
  const e = err(k);
  return <>
    <Slider label="Last year before the change" value={year} set={setYear} min={1876} max={1964} step={1} show={String(year)} />
    <Plot x={[1871, 1970]} y={[400, 1400]} xt={[1880, 1900, 1920, 1940, 1960]} yt={[400, 800, 1200]} xl="" yl="Nile flow, 10⁸ m³ per year" label="Nile flow with a step at the chosen year">
      {(X, Y) => <><path d={line(NILE, X, Y, 1871)} fill="none" stroke="#94A3B8" strokeWidth="1.8" />
        <line x1={X(1871)} x2={X(1970)} y1={Y(fit.c)} y2={Y(fit.c + 99 * fit.s)} stroke={RED} strokeWidth="2" strokeDasharray="6 5" />
        <line x1={X(1871)} x2={X(year + 0.5)} y1={Y(mean(a))} y2={Y(mean(a))} stroke={A} strokeWidth="4" /><line x1={X(year + 0.5)} x2={X(1970)} y1={Y(mean(b))} y2={Y(mean(b))} stroke={A} strokeWidth="4" /></>}
    </Plot>
    <Bars max={180} rows={[["Error of a step here", e], ["Error of a straight line", fit.e, RED]]} />
    <Say>{e < fit.e ? "The step beats the line." : "The line still beats this step."} {year === 1898 ? "This is the best break in the record." : `Can you find the year with the smallest error? Move ${year > 1898 ? "earlier" : "later"}.`}</Say>
  </>;
}

// Least squares by Gaussian elimination, enough for a few harmonics.
function solve(M: number[][], v: number[]) {
  const n = v.length, a = M.map((r, i) => [...r, v[i]]);
  for (let i = 0; i < n; i++) { let p = i; for (let j = i; j < n; j++) if (Math.abs(a[j][i]) > Math.abs(a[p][i])) p = j; [a[i], a[p]] = [a[p], a[i]]; for (let j = 0; j < n; j++) if (j !== i) { const f = a[j][i] / a[i][i]; for (let c = i; c <= n; c++) a[j][c] -= f * a[i][c]; } }
  return a.map((r, i) => r[n] / r[i]);
}
function Harmonics() {
  const [k, setK] = useState(1), [keep, setKeep] = useState(40);
  const f = (t: number) => 0.5 + 0.12 * Math.cos(2 * Math.PI * (t - 0.35)) + 0.1 * Math.cos(4 * Math.PI * (t - 0.3));
  const row = (t: number) => [1, ...Array.from({ length: k }, (_, j) => [Math.cos(2 * Math.PI * (j + 1) * t), Math.sin(2 * Math.PI * (j + 1) * t)]).flat()];
  const { pts, c } = useMemo(() => {
    const r = random(5), all = Array.from({ length: 90 }, () => { const t = r.u() * 2; return [t, f(t) + 0.03 * r.n()] as [number, number]; }), pts = all.slice(0, keep), R = pts.map((p) => row(p[0]));
    const m = R[0].length, M = Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => R.reduce((s, q) => s + q[i] * q[j], 0) + (i === j ? 1e-9 : 0)));
    return { pts, c: solve(M, Array.from({ length: m }, (_, i) => R.reduce((s, q, n) => s + q[i] * pts[n][1], 0))) };
  }, [k, keep]);
  const g = (t: number) => row(t).reduce((s, v, i) => s + v * c[i], 0), e = Math.sqrt(mean(span(0, 2, 200).map((t) => (g(t) - f(t)) ** 2)));
  return <>
    <Slider label="Harmonics" value={k} set={setK} min={1} max={6} step={1} show={String(k)} />
    <Slider label="Clear images in two years" value={keep} set={setKeep} min={14} max={90} step={2} show={String(keep)} />
    <Plot x={[0, 2]} y={[0.1, 0.9]} xt={[0, 0.5, 1, 1.5, 2]} yt={[0.2, 0.4, 0.6, 0.8]} fx={(v) => `${v * 12} mo`} xl="" yl="NDVI" label="Harmonic model fitted to irregular images">
      {(X, Y) => <><path d={path(span(0, 2, 160).map((t) => [X(t), Y(f(t))]))} fill="none" stroke="#94A3B8" strokeWidth="2" strokeDasharray="6 5" />{pts.map((p) => <circle key={p[0]} cx={X(p[0])} cy={Y(p[1])} r="4" fill={S} />)}
        <path d={path(span(0, 2, 200).map((t) => [X(t), Y(Math.max(0.1, Math.min(0.9, g(t))))]))} fill="none" stroke={A} strokeWidth="3.5" /></>}
    </Plot>
    <Say>Error against the true curve (dashed): {e.toFixed(3)}. {k === 1 ? "One harmonic can only draw one season a year. This field has two." : e > 0.03 ? "Too many harmonics for so few images: the curve invents waves in the gaps." : "The curve follows both seasons and ignores the noise."}</Say>
  </>;
}

function Spurious() {
  const [seed, setSeed] = useState(3), [diff, setDiff] = useState(false);
  const [a, b] = useMemo(() => { const r = random(seed); return [0, 1].map(() => { let s = 0; return Array.from({ length: 240 }, () => (s += r.n())); }); }, [seed]);
  const d = (v: number[]) => v.slice(1).map((x, i) => x - v[i]), z = (v: number[]) => { const m = mean(v), s = sd(v); return v.map((x) => (x - m) / s); };
  const [p, q] = diff ? [z(d(a)), z(d(b))] : [z(a), z(b)], r = corr(p, q);
  return <>
    <div className="flex flex-wrap gap-2"><button type="button" onClick={() => setSeed(seed + 1)} className={tab(true)}>New pair of series</button><button type="button" aria-pressed={diff} onClick={() => setDiff(!diff)} className={tab(diff)}>Compare the monthly changes</button></div>
    <Plot x={[0, 240]} y={[-3.5, 3.5]} xt={[0, 60, 120, 180, 240]} yt={[-2, 0, 2]} xl="month" yl="standardized value" label="Two unrelated series">
      {(X, Y) => <><path d={line(p, X, Y)} fill="none" stroke={A} strokeWidth="2.5" /><path d={line(q, X, Y)} fill="none" stroke={RED} strokeWidth="2.5" /></>}
    </Plot>
    <Say>Correlation {r.toFixed(2)}. {Math.abs(r) > 0.13 ? `The usual test calls this significant, and the two series have nothing to do with each other.` : "Correctly close to zero."} {diff ? "Comparing changes removes the memory." : "Click a few more pairs and count how often you would have been fooled."}</Say>
  </>;
}

function Forecast() {
  const [start, setStart] = useState(46 * 12 + 11 + 5), PHI = 0.91, s = sd(SST), names = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
  const now = SST[start], f = Array.from({ length: 13 }, (_, h) => [h, PHI ** h * now, 1.96 * s * Math.sqrt(1 - PHI ** (2 * h))]), past = SST.slice(start - 12, start + 1), real = SST.slice(start, start + 13);
  const out = real.filter((v, h) => h > 0 && Math.abs(v - f[h][1]) > f[h][2]).length;
  return <>
    <Slider label="Forecast issued in" value={start} set={setStart} min={360} max={SST.length - 13} step={1} show={`${names[start % 12]} ${1950 + Math.floor(start / 12)}`} />
    <Plot x={[-12, 12]} y={[-4, 6]} xt={[-12, -6, 0, 6, 12]} yt={[-4, -2, 0, 2, 4]} xl="months from the forecast" yl="anomaly off Peru, °C" label="Forecast fan and what happened">
      {(X, Y) => <><path d={`${path(f.map(([h, m, w]) => [X(h), Y(m + w)]))}${[...f].reverse().map(([h, m, w]) => `L${X(h)} ${Y(m - w)}`).join("")}Z`} fill="#BAE6FD" />
        <path d={path(f.map(([h, m]) => [X(h), Y(m)]))} fill="none" stroke={A} strokeWidth="3" /><path d={line(past, X, Y, -12)} fill="none" stroke={INK} strokeWidth="2.5" />
        <path d={line(real, X, Y)} fill="none" stroke={RED} strokeWidth="2.5" strokeDasharray="6 4" /><text x={X(12)} y={Y(-3.6)} textAnchor="end" fill={RED}>dashed: what happened</text></>}
    </Plot>
    <Say>{out} of the next 12 months fell outside the 95% band; about 1 is normal. {out > 3 ? "This is how the start of an El Niño or La Niña looks to a model that only knows the past of one series." : "The forecast fades to the average, and the band widens until it says nothing new."}</Say>
  </>;
}

const ASK: { q: string; how: string; care: string; to: [string, string] }[] = [
  { q: "Is it getting greener or drier?", how: "Remove the season, then use Sen's slope with a test that accounts for memory.", care: "Plot it first. A step also passes a trend test.", to: ["Tutorial 04", "ts-trends"] },
  { q: "When was it cleared, burnt or flooded?", how: "Model the stable years with harmonics. Raise an alarm after three unusual images in a row.", care: "Check sensor changes and cloud leftovers on that date.", to: ["Tutorials 05 and 06", "ts-breaks"] },
  { q: "When does the season start?", how: "Fit harmonics or a Whittaker smoother, and report the threshold you used.", care: "With gaps over a month, give a range and not a date.", to: ["Tutorial 06", "ts-harmonics"] },
  { q: "Does rain drive the vegetation?", how: "Remove the season, prewhiten, then look at the lags.", care: "Two series with a yearly cycle always correlate.", to: ["Tutorial 07", "ts-links"] },
  { q: "What will happen next month?", how: "Beat persistence and climatology first. Validate forward in time.", care: "Give an interval, and stop where skill reaches zero.", to: ["Tutorial 08", "ts-forecast"] },
];
function Chooser() {
  const [i, setI] = useState(0), c = ASK[i];
  return <>
    <div className="flex flex-col items-stretch sm:items-start gap-2">{ASK.map((a, k) => <button key={a.q} type="button" aria-pressed={k === i} onClick={() => setI(k)} className={`${tab(k === i)} text-left`}>{a.q}</button>)}</div>
    <div className="mt-6 text-slate-800 space-y-2" aria-live="polite"><p><strong>Do this:</strong> {c.how}</p><p><strong>Watch out:</strong> {c.care}</p><p><Link className="text-[color:var(--a700)] underline font-semibold" to={`/tutorial/${c.to[1]}`}>{c.to[0]}</Link></p></div>
  </>;
}

export const FIGURES: Figures = {
  "ts-sampling": { title: "Let the clouds choose your data", Figure: Sampling },
  "ts-decomposition": { title: "Take the CO₂ record apart", Figure: Decompose },
  "ts-memory": { title: "How long does the ocean remember?", Figure: Memory },
  "ts-trends": { title: "How many years do you need?", Figure: Trend },
  "ts-breaks": { title: "Find the year the Nile changed", Figure: Break },
  "ts-harmonics": { title: "Fit a season to scattered images", Figure: Harmonics },
  "ts-links": { title: "Fool yourself with two random series", Figure: Spurious },
  "ts-forecast": { title: "Issue a forecast, then see what happened", Figure: Forecast },
  "ts-capstone": { title: "Start from your question", Figure: Chooser },
};
