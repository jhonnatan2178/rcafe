import React, { useEffect } from "react";
import { Routes, Route, Link, useLocation } from "react-router-dom";

import { Layout } from "./components/Layout";
import { TutorialCard } from "./components/TutorialCard";
import TutorialsPage from "./components/TutorialsPage";
import TutorialPage from "./components/TutorialPage";
import RiskAnalysisPage from "./components/RiskAnalysisPage";
import TimeSeriesPage from "./components/TimeSeriesPage";
import ResourcesPage from "./components/ResourcesPage";

import { TUTORIALS } from "./constants";

function HomePage() {

  const latestTutorials = [...TUTORIALS]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 2);

  return (
    <>
      {/* ================= HERO CON VIDEO ================= */}
      <section className="relative min-h-[600px] flex items-center overflow-hidden">

        {/* VIDEO DE FONDO */}
        <video
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        >
          {/* media: phones show the still image, so skip the download */}
          <source src="/videos/nature.mp4" type="video/mp4" media="(min-width: 768px)" />
        </video>
        {/* IMAGEN FALLBACK (MÓVIL + SI FALLA VIDEO) */}
        <div
          className="absolute inset-0 bg-cover bg-center md:hidden"
          style={{ backgroundImage: "url(/images/tutorials/spatial.jpg)" }}
        />
        {/* OVERLAY OSCURO */}
        <div className="absolute inset-0 bg-emerald-950/70" />

        {/* CONTENIDO */}
        <div className="relative z-10 max-w-7xl mx-auto px-6">
          <div className="max-w-xl">

            <h2 className="text-5xl font-extrabold mb-6 leading-tight text-white">
              Master GIS for{" "}
              <span className="text-emerald-400">
                Environment & Risk
              </span>
            </h2>

            <p className="text-xl text-emerald-100 mb-8">
              New to GIS, or looking to expand your skills? You’re in the right place. EcoGeo offers clear, practical tutorials for environmental and risk applications.
            </p>

            <Link
              to="/tutorials"
              className="bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold px-8 py-4 rounded-xl transition-all shadow-lg inline-block"
            >
              Explore Tutorials
            </Link>

          </div>
        </div>
      </section>

      {/* ================= LATEST TUTORIALS ================= */}
      <section className="max-w-7xl mx-auto py-20 px-6">

        <div className="mb-12">
          <h2 className="text-3xl font-bold text-slate-900">
            Latest Tutorials
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {latestTutorials.map((tutorial) => (
            <TutorialCard
              key={tutorial.id}
              tutorial={tutorial}
            />
          ))}
        </div>

      </section>
    </>
  );
}

// New pages open at the top instead of keeping the previous scroll position.
function ScrollToTop() {
  const { pathname, hash } = useLocation();
  // Braces matter: scrollTo returns a Promise in recent Chrome versions, and React
  // would treat a returned value as a cleanup function and crash on navigation.
  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView(); else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function NotFoundPage() {
  return (
    <section className="max-w-4xl mx-auto py-20 px-6">
      <h1 className="text-3xl font-bold mb-4">Page not found</h1>
      <Link to="/" className="text-emerald-600 font-semibold hover:underline">
        ← Back to home
      </Link>
    </section>
  );
}

function App() {
  return (
    <Layout>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/tutorials" element={<TutorialsPage />} />
        <Route path="/tutorial/:id" element={<TutorialPage />} />
        <Route path="/risk-analysis" element={<RiskAnalysisPage />} />
        <Route path="/time-series" element={<TimeSeriesPage />} />
        <Route path="/resources" element={<ResourcesPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Layout>
  );
}

export default App;