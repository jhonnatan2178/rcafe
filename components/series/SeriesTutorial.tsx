// Page for one tutorial of a series (risk, time series): the text, an interactive figure where the text has <!--figure-->,
// the worked code with its real output, exercises, references and series links.
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { TUTORIALS } from "../../constants";
import type { TutorialSection } from "../../types";
import { SERIES } from "./config";
import TutorialImages from "../TutorialImages";

export interface Extra {
  output: string;
  quiz: { q: string; options: string[]; answer: number; why: string }[];
  exercise: { title: string; task: string; solution: string; output: string; note: string };
  refs: { text: string; doi?: string; url?: string }[];
}
export type Figures = Record<string, { title: string; Figure: React.ComponentType }>;
const COLAB = "https://colab.research.google.com/github/jhonnatan2178/rcafe/blob/main/notebooks/";

const PROSE = `prose prose-slate max-w-3xl mx-auto
   prose-h1:text-3xl prose-h2:text-2xl prose-h3:text-xl
   prose-h2:mt-10 prose-h3:mt-8
   prose-a:text-[color:var(--a700)] prose-a:font-semibold prose-a:underline
   prose-ul:list-disc prose-ul:pl-6
   prose-ol:list-decimal prose-ol:pl-6
   prose-li:my-2 prose-li:marker:text-[color:var(--a600)]
   prose-code:bg-slate-100 prose-code:text-[color:var(--a800)]
   prose-code:px-1 prose-code:py-0.5 prose-code:rounded
   prose-code:before:content-none prose-code:after:content-none`;

function Code({ code }: { code: string }) {
  const [label, setLabel] = useState("Copy");
  const copy = () => navigator.clipboard.writeText(code).then(() => setLabel("Copied"), () => setLabel("Select and copy"));
  return (
    <div className="relative bg-slate-900 text-[color:var(--a100)] rounded-xl my-4">
      <button type="button" onClick={copy} className="absolute right-2 top-2 min-h-[36px] px-3 text-sm bg-slate-700 hover:bg-slate-600 text-white rounded">{label}</button>
      <pre className="p-5 pt-14 overflow-x-auto text-sm"><code>{code}</code></pre>
    </div>
  );
}
const Output = ({ text }: { text: string }) => (
  <><p className="text-sm font-semibold text-slate-700">Output</p>
    <pre className="mt-1 mb-4 p-4 bg-slate-100 text-slate-800 rounded-xl overflow-x-auto text-sm">{text}</pre></>
);

function Quiz({ q, options, answer, why }: { q: string; options: string[]; answer: number; why: string }) {
  const [pick, setPick] = useState<number | null>(null);
  return (
    <fieldset className="mb-8">
      <legend className="font-semibold text-slate-900 mb-2">{q}</legend>
      {options.map((o, i) => (
        <button key={o} type="button" onClick={() => setPick(i)} aria-pressed={pick === i}
          className={`block w-full text-left min-h-[44px] px-4 py-2 my-2 border-2 rounded-lg bg-white ${pick !== i ? "border-slate-200 hover:border-[color:var(--a500)]" : i === answer ? "border-emerald-600" : "border-red-600 border-dashed"}`}>{o}</button>
      ))}
      <p className="min-h-[1.5rem] text-slate-700" role="status">{pick === null ? "" : pick === answer ? `Correct. ${why}` : "Not this one. Try another answer."}</p>
    </fieldset>
  );
}

export default function SeriesTutorial({ tutorial, figures, extras }: { tutorial: TutorialSection; figures: Figures; extras: Record<string, Extra> }) {
  const conf = SERIES[tutorial.category];
  const series = TUTORIALS.filter((t) => t.category === tutorial.category).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const at = series.findIndex((t) => t.id === tutorial.id), prev = series[at - 1], next = series[at + 1];
  const extra = extras[tutorial.id], fig = figures[tutorial.id];
  const [before, after = ""] = tutorial.content.split("<!--figure-->");
  const name = (t: TutorialSection) => t.title.replace(/^\d+\s*-\s*/, "");

  useEffect(() => {
    const old = document.title;
    document.title = `${name(tutorial)} | EcoGeo Tutor`;
    return () => { document.title = old; };
  }, [tutorial]);

  return (
    <div style={conf.colors}>
      <div className="relative h-[380px] bg-slate-900 bg-cover bg-center" style={tutorial.image ? { backgroundImage: `url(${tutorial.image})` } : undefined}>
        <div className="absolute inset-0 bg-black/60" />
        <div className="relative z-10 max-w-4xl mx-auto h-full flex flex-col justify-end px-6 pb-10">
          <h1 className="text-4xl md:text-5xl font-extrabold text-white">{tutorial.title}</h1>
          <p className="text-[color:var(--a300)] mt-2"><Link to={conf.path} className="underline">{tutorial.category}</Link> • {tutorial.level}</p>
        </div>
      </div>

      <article className="max-w-4xl mx-auto py-16 px-6">
        <div className={PROSE} dangerouslySetInnerHTML={{ __html: before }} />
        <TutorialImages id={tutorial.id} slot="intro" />
        {fig && (
          <section className="my-12 p-5 sm:p-8 bg-[color:var(--a50)] border border-[color:var(--a200)] rounded-xl">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">{fig.title}</h2>
            <fig.Figure />
          </section>
        )}
        <div className={PROSE} dangerouslySetInnerHTML={{ __html: after }} />

        <section className="mt-14">
          <h2 className="text-2xl font-bold text-slate-900">Worked example in Python</h2>
          <p className="mt-2"><a href={COLAB + conf.notebook} target="_blank" rel="noopener noreferrer" className="text-[color:var(--a700)] font-semibold underline">Open the notebook in Colab</a></p>
          <Code code={tutorial.codeSnippet.trim()} />
          {extra?.output && <Output text={extra.output} />}
          <TutorialImages id={tutorial.id} slot="output" />
        </section>

        {extra && (
          <>
            <section className="mt-14">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Check yourself</h2>
              {extra.quiz.map((q) => <Quiz key={q.q} {...q} />)}
            </section>
            <section className="mt-6">
              <h2 className="text-2xl font-bold text-slate-900">Exercise: {extra.exercise.title.charAt(0).toLowerCase() + extra.exercise.title.slice(1)}</h2>
              <p className="mt-3 text-slate-700 leading-7">{extra.exercise.task}</p>
              <details className="mt-3">
                <summary className="cursor-pointer min-h-[44px] py-2 font-semibold text-[color:var(--a700)]">Show one solution</summary>
                <Code code={extra.exercise.solution} />
                <Output text={extra.exercise.output} />
                <p className="text-slate-700">{extra.exercise.note}</p>
              </details>
            </section>
            <section className="mt-14">
              <h2 className="text-2xl font-bold text-slate-900 mb-3">References</h2>
              <ul className="space-y-3 text-slate-700">
                {extra.refs.map((r) => <li key={r.text}>{r.text}{r.doi && <> <a className="text-[color:var(--a700)] underline break-words" href={`https://doi.org/${r.doi}`} target="_blank" rel="noopener noreferrer">doi:{r.doi}</a></>}{r.url && <> <a className="text-[color:var(--a700)] underline break-words" href={r.url} target="_blank" rel="noopener noreferrer">{r.url.replace("https://", "")}</a></>}</li>)}
              </ul>
            </section>
          </>
        )}

        <nav aria-label="Series" className="mt-16 pt-6 border-t border-slate-200 grid sm:grid-cols-2 gap-6">
          <div>{prev && <Link to={`/tutorial/${prev.id}`} className="text-[color:var(--a700)] font-semibold hover:underline">← {name(prev)}</Link>}</div>
          <div className="sm:text-right">{next ? <Link to={`/tutorial/${next.id}`} className="text-[color:var(--a700)] font-semibold hover:underline">{name(next)} →</Link>
            : <Link to={conf.path} className="text-[color:var(--a700)] font-semibold hover:underline">{conf.path === "/tutorials" ? "All tutorials" : "Back to the series"}</Link>}</div>
        </nav>
      </article>
    </div>
  );
}
