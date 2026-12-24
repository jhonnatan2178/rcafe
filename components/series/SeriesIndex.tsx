import { Link } from "react-router-dom";
import { TUTORIALS } from "../../constants";
import { SERIES } from "./config";

// Numbered list of every tutorial in a series, oldest first.
export function SeriesIndex({ category, title = "The series, in order", intro }: { category: string; title?: string; intro?: string }) {
  const items = TUTORIALS.filter((t) => t.category === category).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  return (
    <section className="max-w-4xl mx-auto px-6 py-20" style={SERIES[category].colors}>
      <div className="flex items-baseline justify-between mb-12 border-b border-slate-200 pb-6">
        <h2 className="text-2xl font-bold text-slate-900">{title}</h2>
        <span className="font-mono text-sm text-slate-500">{items.length} tutorials</span>
      </div>
      {intro && <p className="text-lg text-slate-700 -mt-6 mb-4 max-w-2xl">{intro}</p>}
      <ol className="divide-y divide-slate-200">
        {items.map((t, i) => (
          <li key={t.id} className="py-8 group">
            <Link to={`/tutorial/${t.id}`} className="flex gap-6 items-start">
              <span className="font-mono text-2xl text-[color:var(--a500)] font-bold w-10 shrink-0">{String(i + 1).padStart(2, "0")}</span>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2 flex-wrap">
                  <h3 className="text-xl font-bold text-slate-900 group-hover:text-[color:var(--a700)] transition-colors">{t.title.replace(/^\d+\s*-\s*/, "")}</h3>
                  <span className="text-xs font-mono uppercase tracking-wide border border-slate-300 text-slate-500 rounded-full px-2 py-0.5">{t.level}</span>
                </div>
                <p className="text-slate-600">{t.description}</p>
              </div>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
