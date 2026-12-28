import type { CSSProperties } from "react";

interface Series { path: string; notebook: string; colors: CSSProperties }
const palette = (c: string[]) => Object.fromEntries([50, 100, 200, 300, 500, 600, 700, 800].map((k, i) => [`--a${k}`, c[i]])) as CSSProperties;

// Tutorials in these categories get the series page. Their landing page is path; with /tutorials, they appear in the general list.
export const SERIES: Record<string, Series> = {
  "Risk & Decision Analysis": {
    path: "/risk-analysis", notebook: "risk-analysis-series.ipynb",
    colors: palette(["#FFFBEB", "#FEF3C7", "#FDE68A", "#FCD34D", "#F59E0B", "#D97706", "#B45309", "#92400E"]),
  },
  "Time Series & Remote Sensing": {
    path: "/time-series", notebook: "time-series-remote-sensing.ipynb",
    colors: palette(["#F0F9FF", "#E0F2FE", "#BAE6FD", "#7DD3FC", "#0EA5E9", "#0369A1", "#0369A1", "#075985"]),
  },
  "Environmental Case Files": {
    path: "/tutorials", notebook: "case-mapocho-mine-spill.ipynb",
    colors: palette(["#F0FDFA", "#CCFBF1", "#99F6E4", "#5EEAD4", "#14B8A6", "#0F766E", "#0F766E", "#115E59"]),
  },
  "El Niño in Colombia and Ecuador": {
    path: "/time-series", notebook: "el-nino-theory.ipynb",
    colors: palette(["#FEF2F2", "#FEE2E2", "#FECACA", "#FCA5A5", "#EF4444", "#B91C1C", "#B91C1C", "#991B1B"]),
  },
};
