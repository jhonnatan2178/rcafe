// Interactive figures for the El Niño in Colombia and Ecuador series, one per tutorial id.
import React, { useMemo, useState } from "react";
import { ACCENT as A, Bars, INK, Plot, S, Say, Slider, TEAL, path, span, tab } from "../series/kit";
import type { Figures } from "../series/SeriesTutorial";
import { SST } from "../timeseries/data";

const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
const YEARS = [1957, 1972, 1982, 1991, 1997, 2006], COLORS = ["#94A3B8", "#A16207", "#7C3AED", TEAL, A, "#0369A1"];

// Coastal warming in six event years, against a normal period that the reader chooses.
function Ocean() {
  const [first, setFirst] = useState(1950), [on, setOn] = useState([1982, 1997]);
  const normal = useMemo(() => Array.from({ length: 12 }, (_, m) => mean(SST.filter((_, i) => i % 12 === m && i >= (first - 1950) * 12 && i < (first - 1920) * 12))), [first]);
  const a = SST.map((v, i) => v - normal[i % 12]), three = a.map((_, i) => (i && i < a.length - 1 ? (a[i - 1] + a[i] + a[i + 1]) / 3 : NaN));
  const warm = (100 * three.filter((v) => v >= 0.5).length) / (three.length - 2);
  return <>
    <div className="flex flex-wrap gap-2 mb-2">{YEARS.map((y) => <button key={y} type="button" aria-pressed={on.includes(y)} onClick={() => setOn(on.includes(y) ? on.filter((v) => v !== y) : [...on, y])} className={tab(on.includes(y))}>{y}</button>)}</div>
    <Slider label="Normal period starts in" value={first} set={setFirst} min={1950} max={1981} step={1} show={`${first}`} />
    <Plot x={[1, 24]} y={[-2, 5]} xt={[1, 7, 13, 19]} yt={[-2, 0, 2, 4]} fx={(v) => ({ 1: "Jan", 7: "Jul", 13: "Jan", 19: "Jul" } as Record<number, string>)[v]} xl="first and second year" yl="anomaly off Peru, °C" label="Sea temperature anomaly off Peru in the chosen event years">
      {(X, Y) => <><line x1={X(1)} x2={X(24)} y1={Y(0.5)} y2={Y(0.5)} stroke={INK} strokeDasharray="6 5" />
        {YEARS.map((y, k) => { if (!on.includes(y)) return null; const v = three.slice((y - 1950) * 12, (y - 1948) * 12), i = v.indexOf(Math.max(...v.filter((q) => !isNaN(q))));
          return <g key={y}><path d={path(v.map((q, j) => [X(j + 1), Y(isNaN(q) ? 0 : q)]))} fill="none" stroke={COLORS[k]} strokeWidth="3" /><text x={X(Math.min(Math.max(i + 1, 3), 22))} y={Y(v[i]) - 8} textAnchor="middle" fill={COLORS[k]} fontWeight="600">{y}</text></g>; })}</>}
    </Plot>
    <Say>With {first}–{first + 29} as normal, {warm.toFixed(0)}% of all months from 1950 to 2010 count as warm (above 0.5 °C, dashed). The ocean never changed. Only your definition did.</Say>
  </>;
}

const heat = (evaporation: number, energy: number) => (energy * (1 - evaporation) * 40) / 905;
function Heat() {
  const [dry, setDry] = useState(0), [green, setGreen] = useState(20);
  const energy = 450 + 25 * dry / 100, city = heat((green / 100) * (1 - 0.25 * dry / 100), energy), rural = heat(0.6 - 0.25 * dry / 100, energy);
  return <>
    <Slider label="Drought" value={dry} set={setDry} min={0} max={100} step={5} show={`${dry}%`} />
    <Slider label="Evaporation in the city" value={green} set={setGreen} min={5} max={60} step={5} show={`${green}%`} />
    <Bars max={20} unit=" °C" rows={[["City, surface minus air", city, A], ["Countryside, surface minus air", rural, TEAL], ["Heat island", city - rural, S]]} />
    <Say>{city < rural - 0.05 ? "The city evaporates as much as the fields, and the island is gone." : `The heat island is ${(city - rural).toFixed(1)} °C.`} {dry >= 30 ? "Drought made both places hotter, and the gap between them smaller." : green >= 40 ? "Water and plants inside the city are what shrinks a heat island without heating the countryside." : "Now move the drought slider and watch all three bars."}</Say>
  </>;
}

// Simulated blocks: 12 squares from the hills to the west, 12 blocks each. True effect: -0.6 C per 10 points.
const NOISE = (() => { let s = 12345; const u = () => (s = (s * 48271) % 2147483647) / 2147483647; return Array.from({ length: 144 }, () => [Math.sqrt(-2 * Math.log(u())) * Math.cos(6.2832 * u()), Math.sqrt(-2 * Math.log(u())) * Math.cos(6.2832 * u())]); })();
function Trees() {
  const [near, setNear] = useState(false), [hill, setHill] = useState(4);
  const pts = NOISE.map(([a, b], i) => { const g = Math.floor(i / 12), h = g / 11, t = Math.max(0, 6 + 18 * h + 5 * a); return { g, h, t, y: 30 - hill * h - 0.06 * t + 0.6 * b }; });
  const mt = mean(pts.map((p) => p.t)), my = mean(pts.map((p) => p.y));
  const q = pts.map((p) => { if (!near) return { ...p, x: p.t, z: p.y }; const s = pts.filter((v) => v.g === p.g); return { ...p, x: p.t - mean(s.map((v) => v.t)) + mt, z: p.y - mean(s.map((v) => v.y)) + my }; });
  const slope = q.reduce((s, p) => s + (p.x - mt) * (p.z - my), 0) / q.reduce((s, p) => s + (p.x - mt) ** 2, 0);
  return <>
    <div className="flex flex-wrap gap-2 mb-2">{[["All blocks", false], ["Only neighbours", true]].map(([l, v]) => <button key={String(l)} type="button" aria-pressed={near === v} onClick={() => setNear(v as boolean)} className={tab(near === v)}>{l}</button>)}</div>
    <Slider label="Cooler near the hills by" value={hill} set={setHill} min={0} max={8} step={0.5} show={`${hill} °C`} />
    <Plot x={[0, 40]} y={[18, 33]} xt={[0, 10, 20, 30, 40]} yt={[20, 24, 28, 32]} xl="tree cover, %" yl="surface temperature, °C" label="Tree cover against surface temperature in simulated blocks">
      {(X, Y) => <>{q.map((p, i) => <circle key={i} cx={X(Math.max(0, Math.min(40, p.x)))} cy={Y(p.z)} r="4" fill={p.h > 0.5 ? TEAL : "#CA8A04"} fillOpacity="0.7" />)}
        <path d={path(span(2, 38, 2).map((v) => [X(v), Y(my + slope * (v - mt))]))} stroke={A} strokeWidth="4" fill="none" /></>}
    </Plot>
    <p className="text-sm text-slate-700"><span style={{ color: TEAL }}>●</span> near the hills &nbsp; <span style={{ color: "#CA8A04" }}>●</span> west of the city &nbsp; (simulated)</p>
    <Say>Apparent effect: {(10 * slope).toFixed(2)} °C per 10 points of tree cover. The true effect is −0.60. {near ? "Neighbours share the same height, so the hills no longer matter." : hill > 1 ? "The line also counts the cooler hills as if trees had caused it." : "Without the hills, the simple comparison is fine."}</Say>
  </>;
}

function Air() {
  const [mix, setMix] = useState(0), [rain, setRain] = useState(10), [smoke, setSmoke] = useState(2);
  const h = 1200 * (1 + mix / 100), wind = 0.27, street = 4320 / (h * (wind + 0.003 * rain)), pm = street + 3 + smoke, base = 4320 / (1200 * 0.3) + 5, gas = 1 / (1 + mix / 100);
  const d = 100 * (pm / base - 1);
  return <>
    <Slider label="Deeper mixing" value={mix} set={setMix} min={0} max={50} step={2} show={`+${mix}%`} />
    <Slider label="Hours with rain" value={rain} set={setRain} min={0} max={20} step={1} show={`${rain}%`} />
    <Slider label="Savanna smoke, µg/m³" value={smoke} set={setSmoke} min={0} max={20} step={1} show={`${smoke}`} />
    <Bars max={40} rows={[["PM2.5 from the city", street, S], ["PM2.5 from the region", 3, "#94A3B8"], ["PM2.5 from smoke", smoke, A], ["PM2.5, total", pm, INK]]} />
    <Say>PM2.5 is {pm.toFixed(1)} µg/m³, {Math.abs(d) < 1 ? "the same as in a normal month" : `${Math.abs(d).toFixed(0)}% ${d > 0 ? "above" : "below"} a normal month`}. NO₂ is {mix ? `${(100 * (1 - gas)).toFixed(0)}% below normal` : "unchanged"}. {d > 1 && mix > 0 ? "Two pollutants, two answers, one month." : "Try an El Niño: mixing +24%, rain 5%, smoke 5."}</Say>
  </>;
}

// Mean monthly rain in mm (CHIRPS v2.0), from notebooks/data/ecuador-rain.csv. Normal: 1991-2020.
type Rain = { coast: number[]; amazon: number[] };
const NORMAL: Rain = { coast: [215.5, 295.5, 318.1, 239.6, 147.9, 70.2, 33.5, 23.4, 36.5, 38.1, 27.9, 71.5], amazon: [214, 233.5, 315.7, 298.5, 307.5, 338.3, 292.4, 215.7, 206.1, 233.1, 225.4, 219.8] };
const RAIN: Record<number, Rain> = {
  1983: { coast: [474, 407.2, 590.8, 401, 340.8, 224.7, 106.5, 56.6, 64.2, 62.2, 30.9, 87.2], amazon: [205.1, 217.1, 370.9, 325, 320.1, 246.9, 325.5, 228.4, 193.9, 273.5, 208.7, 313.6] },
  1998: { coast: [433.5, 799.6, 691.2, 522.4, 301.1, 162.7, 72.6, 32.9, 49.1, 27.8, 20.1, 34.9], amazon: [175.3, 237, 308.1, 302, 351.2, 319.6, 291.4, 229, 180.5, 267.2, 217.5, 160] },
  2016: { coast: [238.3, 230, 325.6, 280.6, 112.3, 36.4, 29.5, 9.7, 48.8, 26.5, 16.9, 49.8], amazon: [116.6, 141.4, 339.5, 348.6, 239, 266.6, 307, 196.4, 206.2, 233.1, 193.3, 164.5] },
  2017: { coast: [394.8, 285.3, 725.7, 402.4, 284.2, 120.7, 12.6, 26.6, 26.1, 47.1, 17.8, 58.3], amazon: [328.9, 261.6, 426.1, 313.5, 346, 427.4, 207.2, 245.7, 220.5, 166.7, 277.6, 208.3] },
  2023: { coast: [246.5, 303.9, 562.1, 824.1, 212.4, 121.1, 94.2, 43.2, 66.7, 83.1, 44.4, 188.1], amazon: [327.1, 187.9, 371.3, 410, 347.5, 290.7, 379.5, 200, 183.1, 213.2, 234.9, 240.9] },
  2025: { coast: [277.4, 515.2, 500.3, 509.4, 194, 63.6, 34.4, 25.1, 30.7, 54.8, 33.2, 38], amazon: [175.4, 364.6, 420.8, 347.1, 327.9, 351.2, 283.9, 296.9, 194.5, 302.9, 226.4, 92.8] },
  2026: { coast: [211, 414, 337.3, 180.3, 121.5, 80.5, 27.8, 20.9, 93.1, 98.4, 108.5], amazon: [362.5, 261.4, 317.4, 303.1, 237.8, 225.5, 192.9, 137.9, 175.4, 204.3, 184.7] },
};
const RAIN_NOTE: Record<number, string> = {
  1983: "A strong El Niño, with very warm water at the coast.", 1998: "The wettest year of the record on the coast.", 2016: "A strong El Niño in the central Pacific, and no flood year on the coast.",
  2017: "Only the water near the coast was warm.", 2023: "The coast was warm first, and April was the wettest month of all 46 years.", 2025: "A very wet season without an El Niño.", 2026: "January to November. The heavy season is still to come.",
};
function RainYears() {
  const [year, setYear] = useState(1998), [side, setSide] = useState<keyof Rain>("coast");
  const v = RAIN[year][side], u = NORMAL[side], sum = (a: number[]) => a.reduce((p, q) => p + q, 0), share = (100 * sum(v)) / sum(u.slice(0, v.length));
  return <>
    <div className="flex flex-wrap gap-2 mb-2">{([["Coast", "coast"], ["Amazon", "amazon"]] as const).map(([l, k]) => <button key={k} type="button" aria-pressed={side === k} onClick={() => setSide(k)} className={tab(side === k)}>{l}</button>)}</div>
    <div className="flex flex-wrap gap-2 mb-2">{Object.keys(RAIN).map(Number).map((y) => <button key={y} type="button" aria-pressed={year === y} onClick={() => setYear(y)} className={tab(year === y)}>{y}</button>)}</div>
    <Plot x={[0.4, 12.6]} y={[0, 850]} xt={[1, 3, 5, 7, 9, 11]} yt={[0, 200, 400, 600, 800]} fx={(m) => ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m - 1]} xl="" yl="rain, mm per month" label={`Monthly rain in ${year} against normal, ${side} of Ecuador`}>
      {(X, Y) => <>{v.map((q, i) => <rect key={i} x={X(i + 0.65)} width={X(1.35) - X(0.65)} y={Y(q)} height={Y(0) - Y(q)} fill={TEAL} />)}
        {u.map((q, i) => <line key={i} x1={X(i + 0.55)} x2={X(i + 1.45)} y1={Y(q)} y2={Y(q)} stroke={INK} strokeWidth="3" />)}</>}
    </Plot>
    <p className="text-sm text-slate-700"><span style={{ color: TEAL }}>■</span> {year} &nbsp; <strong>—</strong> normal (1991–2020)</p>
    <Say>{year}, {side === "coast" ? "coast" : "Amazon"}: {share.toFixed(0)}% of normal rain. {side === "coast" ? RAIN_NOTE[year] : year === 2026 ? "Since June, the Amazon has been drier than normal while the coast was wetter." : "Now compare it with the coast in the same year."}</Say>
  </>;
}

export const FIGURES: Figures = {
  "nino-ocean": { title: "Compare six warm events", Figure: Ocean },
  "nino-heat": { title: "Dry out the countryside", Figure: Heat },
  "nino-trees": { title: "Trees, or the hills?", Figure: Trees },
  "nino-air": { title: "Fill and empty the box", Figure: Air },
  "nino-rain": { title: "Pick a year, pick a side", Figure: RainYears },
};
