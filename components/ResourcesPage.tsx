interface Resource {
  name: string;
  url: string;
  description: string;
}

const COLAB = "https://colab.research.google.com/github/jhonnatan2178/rcafe/blob/main/notebooks";

const SECTIONS: { title: string; items: Resource[] }[] = [
  {
    title: "Tutorial notebooks",
    items: [
      { name: "Time Series and Remote Sensing", url: `${COLAB}/time-series-remote-sensing.ipynb`, description: "Nine worked examples on time series, several with real data." },
      { name: "El Niño in Colombia and Ecuador", url: `${COLAB}/el-nino-theory.ipynb`, description: "Five worked examples: the ocean, heat islands, trees, air and the rains of Ecuador." },
      { name: "El Niño in Bogotá: workbook (draft)", url: `${COLAB}/el-nino-bogota.ipynb`, description: "The same questions with satellite and station data. Needs Earth Engine, and is not yet tested on live data." },
      { name: "Risk and Decision Analysis", url: `${COLAB}/risk-analysis-series.ipynb`, description: "All 11 worked examples from the risk series, with exercises." },
      { name: "Case file: a mine spill in Santiago", url: `${COLAB}/case-mapocho-mine-spill.ipynb`, description: "River sensors, laboratory samples and a mass balance, with real data." },
      { name: "Vector vs Raster", url: `${COLAB}/vector-vs-raster.ipynb`, description: "The two core GIS data models, ready to run in Google Colab." },
      { name: "Coordinate Reference Systems", url: `${COLAB}/crs-explained.ipynb`, description: "Inspect, choose, and convert projections." },
      { name: "Flood Risk with SAR and DEM", url: `${COLAB}/flood-risk-sar-dem.ipynb`, description: "Flood mapping from Sentinel-1 radar and elevation data." },
      { name: "Córdoba Floods", url: `${COLAB}/cordoba-floods-gee.ipynb`, description: "Flood analysis with Google Earth Engine." },
      { name: "Wildfire Burn Severity", url: `${COLAB}/wildfire-nbr.ipynb`, description: "NBR and dNBR from Sentinel-2 imagery." },
      { name: "Remote Sensing for Agriculture: labs", url: `${COLAB}/rs-agriculture-exercises.ipynb`, description: "Eight Python exercises from the agriculture course." },
      { name: "Remote Sensing for Agriculture: solutions", url: `${COLAB}/rs-agriculture-solutions.ipynb`, description: "The same eight labs, solved and with outputs." },
    ],
  },
  {
    title: "Free data",
    items: [
      { name: "Copernicus Data Space", url: "https://dataspace.copernicus.eu", description: "Sentinel satellite imagery, including Sentinel-1 and Sentinel-2." },
      { name: "USGS EarthExplorer", url: "https://earthexplorer.usgs.gov", description: "Landsat imagery and elevation models." },
      { name: "Natural Earth", url: "https://www.naturalearthdata.com", description: "Global country, river, and city layers for mapping." },
      { name: "Google Earth Engine", url: "https://earthengine.google.com", description: "Cloud platform for large-scale satellite analysis." },
    ],
  },
  {
    title: "Tools and documentation",
    items: [
      { name: "QGIS", url: "https://qgis.org", description: "Free, open-source desktop GIS." },
      { name: "GeoPandas", url: "https://geopandas.org", description: "Vector data analysis in Python." },
      { name: "Rasterio", url: "https://rasterio.readthedocs.io", description: "Raster reading and processing in Python." },
      { name: "sf", url: "https://r-spatial.github.io/sf/", description: "Vector data analysis in R." },
      { name: "terra", url: "https://rspatial.github.io/terra/", description: "Raster and vector analysis in R." },
      { name: "PostGIS", url: "https://postgis.net", description: "Spatial queries in PostgreSQL." },
    ],
  },
];

export default function ResourcesPage() {
  return (
    <section className="max-w-7xl mx-auto py-20 px-6">
      <h1 className="text-4xl font-bold mb-4 text-slate-900">Resources</h1>
      <p className="text-slate-600 mb-16 max-w-2xl">
        Notebooks, open data, and documentation to use alongside the tutorials.
      </p>

      {SECTIONS.map((section) => (
        <div key={section.title} className="mb-16">
          <h2 className="text-2xl font-bold mb-8 text-emerald-700">{section.title}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {section.items.map((item) => (
              <a
                key={item.name}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block bg-white rounded-2xl shadow p-6 hover:shadow-lg transition-shadow"
              >
                <h3 className="font-bold text-lg text-slate-900 mb-2">{item.name}</h3>
                <p className="text-slate-600 text-sm">{item.description}</p>
              </a>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
