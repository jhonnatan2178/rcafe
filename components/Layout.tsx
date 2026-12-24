import React, { useState } from 'react';
import { Link } from "react-router-dom";

const NAV_LINKS = [
  { to: "/tutorials", label: "Tutorials", hover: "hover:text-emerald-400" },
  { to: "/risk-analysis", label: "Risk Analysis", hover: "hover:text-amber-400" },
  { to: "/time-series", label: "Time Series & El Niño", hover: "hover:text-sky-300" },
  { to: "/", label: "Home", hover: "hover:text-emerald-400" },
  { to: "/resources", label: "Resources", hover: "hover:text-emerald-400" },
  // Separate page (about/index.html), so it needs a full page load.
  { to: "/about/", label: "About", hover: "hover:text-emerald-400", reload: true },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col">

      {/* HEADER */}
      <header className="bg-emerald-900 text-white py-4 px-6 sticky top-0 z-50 shadow-lg">
        <div className="max-w-7xl mx-auto flex justify-between items-center">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <svg
              className="w-8 h-8 text-emerald-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <h1 className="text-xl font-bold tracking-tight">
              EcoGeo <span className="text-emerald-400">Tutor</span>
            </h1>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex gap-6 font-medium">
            {NAV_LINKS.map((link) => (
              <Link key={link.to} to={link.to} reloadDocument={link.reload} className={`${link.hover} transition-colors`}>
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Mobile menu button */}
          <button
            type="button"
            className="md:hidden p-2 -mr-2"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path
                strokeLinecap="round"
                strokeWidth={2}
                d={menuOpen ? "M6 6l12 12M18 6L6 18" : "M4 6h16M4 12h16M4 18h16"}
              />
            </svg>
          </button>

        </div>

        {menuOpen && (
          <nav id="mobile-menu" className="md:hidden mt-4 border-t border-emerald-800 pt-2 font-medium">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                reloadDocument={link.reload}
                onClick={() => setMenuOpen(false)}
                className={`block py-3 ${link.hover} transition-colors`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}
      </header>

      {/* MAIN */}
      <main className="flex-grow">
        {children}
      </main>

      {/* FOOTER */}
      <footer className="bg-slate-900 text-slate-400 py-10 px-6 border-t border-slate-800">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">

          <div>
            <h3 className="text-white font-semibold mb-4 text-lg">
              EcoGeo Tutor
            </h3>
            <p>
              Advancing environmental stewardship through geospatial intelligence
              and open-source coding.
            </p>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4 text-lg">
              Specializations
            </h3>
            <ul className="space-y-2">
              <li>Flood Risk Modeling</li>
              <li>Wildfire Severity Mapping</li>
              <li>Land Cover Change Detection</li>
              <li>Coastal Water Quality Monitoring</li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4 text-lg">
              Contact
            </h3>
            <p>
              Questions or corrections? Reach us on{" "}
              <a
                href="https://github.com/jhonnatan2178/rcafe/issues"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-400 hover:underline"
              >
                GitHub
              </a>
              .
            </p>
          </div>

        </div>

        <div className="max-w-7xl mx-auto mt-8 pt-8 border-t border-slate-800 text-center">
          <p>
            © {new Date().getFullYear()} EcoGeo Tutor. Built for Environmental Analysts.
          </p>
        </div>
      </footer>

    </div>
  );
};