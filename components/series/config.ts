import type { CSSProperties } from "react";

// listed: anchor on the Tutorials page, for a series shown there instead of on a page of its own.
interface Series { path: string; notebook: string; colors: CSSProperties; listed?: string }
const palette = (c: string[]) => Object.fromEntries([50, 100, 200, 300, 500, 600, 700, 800].map((k, i) => [`--a${k}`, c[i]])) as CSSProperties;

// Tutorials in these categories get the series page.
export const SERIES: Record<string, Series> = {
  "Risk & Decision Analysis": {
    path: "/risk-analysis", notebook: "risk-analysis-series.ipynb",
    colors: palette(["#FFFBEB", "#FEF3C7", "#FDE68A", "#FCD34D", "#F59E0B", "#D97706", "#B45309", "#92400E"]),
  },
  "Time Series & Remote Sensing": {
    path: "/time-series", notebook: "time-series-remote-sensing.ipynb",
    colors: palette(["#F0F9FF", "#E0F2FE", "#BAE6FD", "#7DD3FC", "#0EA5E9", "#0369A1", "#0369A1", "#075985"]),
  },
  "El Niño in Bogotá": {
    path: "/tutorials#el-nino", listed: "el-nino", notebook: "el-nino-theory.ipynb",
    colors: palette(["#FEF2F2", "#FEE2E2", "#FECACA", "#FCA5A5", "#EF4444", "#B91C1C", "#B91C1C", "#991B1B"]),
  },
};
