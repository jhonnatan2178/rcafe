import SeriesTutorial from "../series/SeriesTutorial";
import type { TutorialSection } from "../../types";
import { FIGURES } from "./figures";
import { EXTRAS } from "./extras";

export default function TimeSeriesTutorial({ tutorial }: { tutorial: TutorialSection }) {
  return <SeriesTutorial tutorial={tutorial} figures={FIGURES} extras={EXTRAS} />;
}
