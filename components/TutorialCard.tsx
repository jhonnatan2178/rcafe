import { Link } from "react-router-dom";

interface Tutorial {
  id: string;
  title: string;
  createdAt: string;
  image?: string;
  url?: string;
  description: string;
}

export function TutorialCard({ tutorial }: { tutorial: Tutorial }) {
  return (
    <div className="bg-white shadow-lg rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-300">

      {/* Imagen */}
      {tutorial.image && (
        <div className="relative">
          <img
            src={tutorial.image}
            alt={tutorial.title}
            className="w-full h-56 object-cover"
          />

          {/* Overlay opcional elegante */}
          <div className="absolute inset-0 bg-black/10" />
        </div>
      )}

      {/* Contenido */}
      <div className="p-6">

        <h2 className="text-2xl font-bold mb-2 text-slate-900">
          {tutorial.title}
        </h2>

        <p className="text-sm text-emerald-600 mb-4">
          {tutorial.createdAt}
        </p>

        <p className="text-slate-600 mb-4 line-clamp-3">
          {tutorial.description}
        </p>

        <Link
          to={tutorial.url ?? `/tutorial/${tutorial.id}`}
          // Separate pages need a full page load.
          reloadDocument={Boolean(tutorial.url)}
          className="inline-block text-emerald-600 font-semibold hover:text-emerald-700 transition-colors"
        >
          Read more →
        </Link>

      </div>
    </div>
  );
}