import { TUTORIALS } from "../constants";
import { TutorialCard } from "./TutorialCard";
import { SERIES } from "./series/config";

// This series has a page of its own, so the list shows one card that opens it.
const TIME_SERIES_CARD = {
  id: "time-series", url: "/time-series", createdAt: "2026-12-24", image: "/images/tutorials/ts-breaks.svg",
  title: "Series: Time Series and Remote Sensing",
  description: "Nine tutorials on reading satellite and environmental records without being fooled: gaps, seasons, memory, trends, breaks and forecasts.",
};

function TutorialsPage() {

  // Categorías únicas — se excluyen las series que viven en su propia sección
  const categories = Array.from(
    new Set(
      TUTORIALS
        .filter(t => !(t.category in SERIES) || SERIES[t.category].listed)
        .map(t => t.category)
    )
  );

  return (
    <section className="max-w-7xl mx-auto py-20 px-6">

      <h1 className="text-4xl font-bold mb-16 text-slate-900">
        GIS Applications
      </h1>

      {categories.map(category => {

        const filteredTutorials = TUTORIALS.filter(
          t => t.category === category
        );

        return (
          <div key={category} id={SERIES[category]?.listed} className="mb-20 scroll-mt-24">

            <h2 className="text-2xl font-bold mb-8 text-emerald-700">
              {category}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {filteredTutorials.map(tutorial => (
                <TutorialCard
                  key={tutorial.id}
                  tutorial={tutorial}
                />
              ))}
            </div>

          </div>
        );
      })}

      <div className="mb-20">
        <h2 className="text-2xl font-bold mb-8 text-emerald-700">Time Series</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <TutorialCard tutorial={TIME_SERIES_CARD} />
        </div>
      </div>

    </section>
  );
}

export default TutorialsPage;