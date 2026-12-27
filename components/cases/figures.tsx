// Interactive figures of the case files, one per tutorial id.
import { useState } from "react";
import { Bars, RED, S, Say, Slider, TEAL } from "../series/kit";
import type { Figures } from "../series/SeriesTutorial";

const REPORTED = { spill: 596, strength: 902, river: 18 }, MEASURED = 15.4, LIMIT = 0.2;

// Dilution of a spill in a river, without the metal that the river already carried.
function Mixing() {
  const [v, setV] = useState(REPORTED);
  const set = (k: keyof typeof REPORTED) => (x: number) => setV({ ...v, [k]: x });
  const total = v.river * 1000 + v.spill, c = (v.spill * v.strength) / total, more = (100 * v.spill) / (v.river * 1000);
  const same = Object.keys(REPORTED).every((k) => v[k as keyof typeof REPORTED] === REPORTED[k as keyof typeof REPORTED]);
  return <>
    <Slider label="Spill, litres per second" value={v.spill} set={set("spill")} min={0} max={700} step={4} show={`${v.spill} L/s`} />
    <Slider label="Manganese in the spill" value={v.strength} set={set("strength")} min={500} max={1400} step={1} show={`${v.strength} mg/L`} />
    <Slider label="River, cubic metres per second" value={v.river} set={set("river")} min={5} max={25} step={1} show={`${v.river} m³/s`} />
    <Bars max={60} rows={[["After mixing, mg/L", c, RED], ["Measured on 4 December, mg/L", MEASURED, TEAL], ["Irrigation limit, mg/L", LIMIT, S]]} />
    <Say>{v.spill === 0 ? "No spill, no extra manganese." : <>The river flow rises by only {more < 1 ? more.toFixed(2) : more.toFixed(1)}%, and the manganese reaches {c.toFixed(c < 1 ? 2 : 0)} mg/L, {c / LIMIT < 0.95 ? "below the irrigation limit" : c / LIMIT < 1.05 ? "right at the irrigation limit" : `${(c / LIMIT).toFixed(c / LIMIT < 10 ? 1 : 0)} times the irrigation limit`}.</>} {same ? "These are the numbers reported for 4 December. Now find the smallest spill that reaches the limit." : ""}</Say>
    {!same && <button type="button" onClick={() => setV(REPORTED)} className="mt-3 min-h-[44px] px-4 border border-slate-400 text-sm font-medium text-slate-700">Back to 4 December</button>}
  </>;
}

export const FIGURES: Figures = {
  "mapocho-mine-spill": { title: "Spill it, and watch it dilute", Figure: Mixing },
};
