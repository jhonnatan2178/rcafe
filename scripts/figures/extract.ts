// Writes each tutorial's code and expected output to scripts/figures/.cache, for the Python scripts to run.
// Run from the project root:
//   npx esbuild scripts/figures/extract.ts --bundle --platform=node --outfile=scripts/figures/.cache/extract.cjs && node scripts/figures/.cache/extract.cjs
import fs from "fs";
import { TUTORIALS } from "../../constants";
import { EXTRAS as risk } from "../../components/risk/extras";
import { EXTRAS as series } from "../../components/timeseries/extras";
import { EXTRAS as nino } from "../../components/elnino/extras";
import { EXTRAS as cases } from "../../components/cases/extras";

const extras: Record<string, { output: string }> = { ...risk, ...series, ...nino, ...cases };
const out = Object.fromEntries(TUTORIALS.map((t) => [t.id, { code: t.codeSnippet, output: extras[t.id]?.output ?? "" }]));
fs.writeFileSync("scripts/figures/.cache/code.json", JSON.stringify(out, null, 1));
