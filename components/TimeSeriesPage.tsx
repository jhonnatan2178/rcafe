import { SeriesIndex } from "./series/SeriesIndex";
import { NILE } from "./timeseries/data";

const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;

// The Nile at Aswan, 1871-1970 (real data): a trend test sees a decline, but the record is one step in 1898.
function NileGraphic() {
  const X = (i: number) => 10 + i * 3.8, Y = (v: number) => 250 - (v - 400) * 0.24, k = 28;
  const before = mean(NILE.slice(0, k)), after = mean(NILE.slice(k));
  return (
    <svg viewBox="0 0 400 300" className="w-full max-w-xl mx-auto" role="img" aria-label="Annual flow of the Nile, 1871 to 1970, with a step down after 1898">
      <polyline points={NILE.map((v, i) => `${X(i)},${Y(v)}`).join(" ")} fill="none" stroke="#7DD3FC" strokeWidth="2" />
      <line x1={X(0)} x2={X(k - 0.5)} y1={Y(before)} y2={Y(before)} stroke="#FDE047" strokeWidth="4" />
      <line x1={X(k - 0.5)} x2={X(99)} y1={Y(after)} y2={Y(after)} stroke="#FDE047" strokeWidth="4" />
      <g fill="#BAE6FD" fontSize="13"><text x={X(0)} y="282">1871</text><text x={X(k)} y="282" textAnchor="middle">1899</text><text x={X(99)} y="282" textAnchor="end">1970</text>
        <text x={X(99)} y="24" textAnchor="end">Nile flow at Aswan</text></g>
    </svg>
  );
}

export default function TimeSeriesPage() {
  return (
    <>
      <section className="bg-[#0C2A3E]">
        <div className="max-w-7xl mx-auto px-6 py-20 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-4xl md:text-5xl font-extrabold text-white leading-tight mb-6">Time series and remote sensing</h1>
            <p className="text-sky-100 text-lg max-w-md mb-4">
              A trend test says that the Nile declined for a century. Look closer, and it is one step in 1898.
            </p>
            <p className="text-sky-100 text-lg max-w-md">
              Nine tutorials on reading satellite and environmental records without being fooled: gaps, seasons, memory, trends, breaks and forecasts. Several examples use real data.
            </p>
            <p className="text-sky-100 text-lg max-w-md mt-4">Then five more follow El Niño from the ocean to the streets of Bogotá and the rains of Ecuador.</p>
          </div>
          <NileGraphic />
        </div>
      </section>
      <SeriesIndex category="Time Series & Remote Sensing" title="Time series, in order" />
      <div className="bg-white border-t border-slate-200">
        <SeriesIndex category="El Niño in Colombia and Ecuador" title="El Niño in Colombia and Ecuador"
          intro="One real question, using the methods above: what does a warm Pacific do to the heat, the trees and the air of a city in the Andes, and to the rain on the coast next door?" />
      </div>
    </>
  );
}
