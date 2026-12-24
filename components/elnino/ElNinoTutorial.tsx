import SeriesTutorial from "../series/SeriesTutorial";
import type { TutorialSection } from "../../types";
import { FIGURES } from "./figures";
import { EXTRAS } from "./extras";

export default function ElNinoTutorial({ tutorial }: { tutorial: TutorialSection }) {
  return <SeriesTutorial tutorial={tutorial} figures={FIGURES} extras={EXTRAS} />;
}
