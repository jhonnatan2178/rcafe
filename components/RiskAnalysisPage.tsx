// Landing page for the "Risk & Decision Analysis" series. It lists every tutorial
// with that category, so new entries in constants.tsx appear automatically.

import { TUTORIALS } from "../constants";
import { SeriesIndex } from "./series/SeriesIndex";

const RISK_CATEGORY = "Risk & Decision Analysis";

// ── signature graphic: a noninferior (Pareto) frontier ───────────────────────
// The one visual every tutorial in this series eventually points back to
// (Tutorials 04, 08, 09) — the frontier curve, the dominated region behind
// it, and a highlighted "chosen compromise" point.
function ParetoFrontierGraphic() {
  return (
    <svg
      viewBox="0 0 400 300"
      className="w-full max-w-sm mx-auto md:mx-0"
      aria-hidden="true"
    >
      {/* axes */}
      <line x1="40" y1="20" x2="40" y2="260" stroke="#64748B" strokeWidth="1.5" />
      <line x1="40" y1="260" x2="380" y2="260" stroke="#64748B" strokeWidth="1.5" />

      {/* dominated region: feasible, but another option is better on both objectives.
          When both objectives are minimized it lies ABOVE the frontier. */}
      <path
        d="M 40 60 C 60 150, 120 205, 190 222 C 250 236, 310 242, 380 245 L 380 30 L 40 30 Z"
        fill="#334155"
        fillOpacity="0.5"
      />

      {/* the noninferior frontier itself */}
      <path
        d="M 40 60 C 60 150, 120 205, 190 222 C 250 236, 310 242, 380 245"
        fill="none"
        stroke="#FBBF24"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* chosen-compromise point (Tutorial 04's SWT best compromise) */}
      <circle cx="190" cy="222" r="6" fill="#FBBF24" stroke="#1E2937" strokeWidth="2" />

      <text x="230" y="120" fill="#94A3B8" fontSize="13" textAnchor="middle">dominated options</text>

      <text x="205" y="284" fill="#94A3B8" fontSize="12" fontFamily="ui-monospace, monospace">
        Cost →
      </text>
      <text
        x="8" y="45" fill="#94A3B8" fontSize="12" fontFamily="ui-monospace, monospace"
        transform="rotate(-90 8 45)"
      >
        Risk →
      </text>
    </svg>
  );
}

export default function RiskAnalysisPage() {
  const riskTutorials = TUTORIALS.filter((t) => t.category === RISK_CATEGORY);

  return (
    <>
      {/* ================= HERO ================= */}
      <section className="relative bg-[#1E2937] overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 py-24 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <p className="font-mono text-xs tracking-[0.2em] text-amber-400 uppercase mb-4">
              Systems Engineering · Risk Analysis
            </p>
            <h1 className="text-4xl md:text-5xl font-extrabold text-white leading-tight mb-6">
              Engineering judgment,
              <br />
              <span className="text-amber-400">quantified.</span>
            </h1>
            <p className="text-slate-300 text-lg max-w-md">
              {riskTutorials.length} tutorials working through Haimes' systems-based
              risk framework — from the risk triplet to extreme-event
              statistics — modernized with the tools used in practice today.
            </p>
          </div>
          <ParetoFrontierGraphic />
        </div>
      </section>

      <SeriesIndex category={RISK_CATEGORY} />
    </>
  );
}
