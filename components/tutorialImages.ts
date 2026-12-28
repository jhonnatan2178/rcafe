// Images of each tutorial: maps ("intro") and results of its code ("output").
// The files are in public/images/tutorials/figures. scripts/figures/README.md explains how to draw them again.
export interface TutorialImage { file: string; width: number; height: number; alt: string; caption: string }
type Slot = "intro" | "output";

export const TUTORIAL_IMAGES: Record<string, Partial<Record<Slot, TutorialImage[]>>> = {
  "gis-foundations": {
    intro: [
      { file: "gis-foundations", width: 1511, height: 779,
        alt: "World map with each continent in its own colour",
        caption: "If your environment works, the test above draws this map." },
    ],
  },
  "vector-vs-raster": {
    output: [
      { file: "vector-vs-raster-vector", width: 357, height: 681,
        alt: "Outline of the Sinú basin filled in blue",
        caption: "Vector: the Sinú basin in northern Colombia, one polygon from HydroBASINS." },
      { file: "vector-vs-raster-overlay", width: 391, height: 681,
        alt: "Elevation raster with the basin boundary in red",
        caption: "Both models together: the basin boundary over an elevation raster." },
      { file: "vector-vs-raster-raster", width: 491, height: 681,
        alt: "Elevation raster cut to the Sinú basin",
        caption: "Raster: the same elevation cut to the basin. It rises from the coast to about 3,600 m." },
      { file: "vector-vs-raster-basins", width: 555, height: 680,
        alt: "All HydroBASINS level 6 polygons of South America",
        caption: "The source layer: 1,946 basins of South America at level 6." },
    ],
  },
  "crs-explained": {
    intro: [
      { file: "crs-explained", width: 1511, height: 513,
        alt: "Two world maps: Greenland looks larger than Africa in Web Mercator and far smaller in an equal-area projection",
        caption: "The same countries measured in two projections. In Web Mercator, Greenland comes out larger than Africa. Its real area is about 2.2 million km²." },
    ],
    output: [
      { file: "crs-explained-map", width: 1046, height: 1111,
        alt: "Map of Colombia with UTM zones 17N, 18N and 19N and a line from Medellín to Bogotá",
        caption: "Bogotá and Medellín both lie in UTM zone 18N, so EPSG:32618 gives a reliable distance of 243 km between them. Base map: Natural Earth." },
    ],
  },
  "first-spatial-analysis": {
    output: [
      { file: "first-spatial-analysis", width: 993, height: 1151,
        alt: "Population density map of South America, darkest in Ecuador and Colombia",
        caption: "The map that the script saves, with four values added as labels. Ecuador is the densest country, at 69 people per km²." },
    ],
  },
  "python-flood-risk": {
    intro: [
      { file: "python-flood-risk-histogram", width: 1511, height: 671,
        alt: "Histogram of backscatter with a small water peak and a large land peak, split at −17 dB",
        caption: "Water and land form two peaks, and the threshold sits in the valley between them. Simulated scene, so your own images will look different." },
    ],
    output: [
      { file: "python-flood-risk", width: 1509, height: 1487,
        alt: "Four panels: radar backscatter, elevation, slope and the final flood extent",
        caption: "What the code produces. The orange patches are as dark as water in the radar image, but the terrain masks remove them. Simulated scene, so your own images will look different." },
      { file: "cordoba-gee-agreement", width: 923, height: 889,
        alt: "Map of the Montería area comparing a radar flood map with the official Copernicus map",
        caption: "The same idea on a real flood: Córdoba, Colombia, February 2026, checked against the Copernicus map EMSR865. Red pixels are false alarms. See the <a href=\"/tutorial/cordoba-gee\">Córdoba tutorial</a>." },
    ],
  },
  "cordoba-gee": {
    intro: [
      { file: "cordoba-gee-map", width: 1111, height: 1022,
        alt: "Map of Córdoba department with Montería, Lorica and Ayapel and the box used in the code",
        caption: "The department of Córdoba and the box that the code uses for the Sinú basin. Base map: Natural Earth." },
    ],
    output: [
      { file: "cordoba-gee-municipalities", width: 1524, height: 719,
        alt: "Bar chart of flooded area by municipality and pie chart of severity classes",
        caption: "Flooded area by municipality, from the notebook. Montería (187 km²) and Lorica (119 km²) lead." },
      { file: "cordoba-gee-ndvi", width: 1289, height: 489,
        alt: "Line chart of mean NDVI in Córdoba from January 2025 to mid 2026",
        caption: "Mean NDVI of the department. NDVI was also low in February to April 2025, so compare the same months before you blame the flood." },
      { file: "cordoba-gee-agreement", width: 923, height: 889,
        alt: "Map of agreement between the radar flood map and Copernicus EMSR865",
        caption: "Check against Copernicus EMSR865. Accuracy is 90% because most of the land is dry. The overlap of the two flood maps (IoU) is only 0.24." },
      { file: "cordoba-gee-shap", width: 755, height: 420,
        alt: "SHAP plot ranking elevation, backscatter and distance to water",
        caption: "What drives the CatBoost model in the last part of the notebook: elevation first, then backscatter after the flood." },
    ],
  },
  "r-wildfire-nbr": {
    output: [
      { file: "r-wildfire-nbr-change", width: 1440, height: 918,
        alt: "NBR before and after a fire, side by side",
        caption: "NBR before and after the fire. The cloud covers only the second image, but it is masked in both. Simulated scene, so your own images will look different." },
      { file: "r-wildfire-nbr", width: 1409, height: 931,
        alt: "Burn severity map with the area of each class",
        caption: "The severity map from dNBR, with the area of each class. Simulated scene, so your own images will look different." },
    ],
  },
  "water-quality": {
    intro: [
      { file: "water-quality-map", width: 1085, height: 951,
        alt: "Map of the northern Adriatic Sea with Venice, Chioggia and the Po river",
        caption: "The northern Adriatic and the lagoon of Venice, where these methods were applied. Base map: Natural Earth." },
    ],
    output: [
      { file: "water-quality", width: 1509, height: 1429,
        alt: "Four panels of a lagoon: NDWI, chlorophyll-a, suspended matter and CDOM index",
        caption: "The four layers that the code calculates: a river plume carries sediment, and a bloom raises chlorophyll elsewhere in the lagoon. Simulated lagoon with example coefficients." },
    ],
  },
  "pyqgis-ai": {
    output: [
      { file: "pyqgis-ai", width: 1100, height: 1300,
        alt: "QGIS map of nine river stations with 500 m buffers, four of them red",
        caption: "The steps above, run in QGIS: load the stations, filter by value, reproject to UTM 18N, buffer by 500 m and style. Red stations average more than 100 mg/L. The nine stations on the Magdalena River are simulated." },
    ],
  },
  "sql-basics-to-expert": {
    intro: [
      { file: "sql-basics-to-expert", width: 1511, height: 711,
        alt: "Monthly readings of one station as dots with a smoother line for the three-row average",
        caption: "The window function at work: every reading of station M07 stays, and the average of three rows runs beside it. Simulated readings." },
    ],
    output: [
      { file: "sql-basics-to-expert-map", width: 778, height: 1071,
        alt: "Nine stations along a river; the three inside a 5 km circle are red",
        caption: "ST_DWithin keeps the three stations within 5 km of the query point. Result from PostGIS, with simulated stations on the Magdalena River." },
    ],
  },
  "systems-risk-analysis": {
    output: [
      { file: "systems-risk-analysis", width: 1511, height: 714,
        alt: "Maps of probability, consequence and the resulting risk class",
        caption: "The three layers of the example. High risk appears where a likely hazard meets a place that matters, and the strip without data stays grey." },
    ],
  },
  "decision-analysis": {
    output: [
      { file: "decision-analysis", width: 1511, height: 751,
        alt: "Histogram of the expected value of keeping the beach open, split at the value of closing it",
        caption: "Each sample is one possible state of the world. In 42.5% of them (grey), keeping the beach open is the better policy." },
    ],
  },
  "hierarchical-holographic-modeling": {
    output: [
      { file: "hierarchical-holographic-modeling", width: 1487, height: 1071,
        alt: "Diagram linking five viewpoints to thirteen risks; two risks have two links",
        caption: "The tree of the example as a network. The two red risks appear under two viewpoints, so they deserve attention first." },
    ],
  },
  "multiobjective-tradeoff": {
    output: [
      { file: "multiobjective-tradeoff", width: 1511, height: 771,
        alt: "Curve of treatment cost against remaining risk with the best compromise marked",
        caption: "Each point is the cheapest way to meet one risk limit. The diamond is the compromise that the code finds." },
    ],
  },
  "uncertainty-sensitivity-analysis": {
    output: [
      { file: "uncertainty-sensitivity-analysis", width: 1511, height: 672,
        alt: "Bar charts comparing one-at-a-time swings with Sobol indices",
        caption: "Both methods put the decay rate first. Only the Sobol indices show how much each parameter adds through interactions." },
    ],
  },
  "risk-filtering-ranking-management": {
    output: [
      { file: "risk-filtering-ranking-management", width: 1511, height: 731,
        alt: "Expected loss and worst-year loss for five risks",
        caption: "The averages are close together, but the bad years are not. The plant bypass stands out only in the worst 5% of years." },
    ],
  },
  "extreme-events-pmrm": {
    output: [
      { file: "extreme-events-pmrm", width: 1511, height: 771,
        alt: "Probability of exceeding each damage level for two policies",
        caption: "The two policies cost about the same on average. In the rare years at the bottom of the chart, policy B does far more damage." },
    ],
  },
  "multiobjective-decision-trees": {
    output: [
      { file: "multiobjective-decision-trees", width: 1511, height: 731,
        alt: "Scatter of cost and health risk for three strategies",
        caption: "The three strategies of the example. None is better on both goals, so all three stay on the table." },
    ],
  },
  "multiobjective-risk-impact-analysis": {
    output: [
      { file: "multiobjective-risk-impact-analysis", width: 1511, height: 831,
        alt: "Two-stage tree with probability, risk and cost for each path",
        caption: "The four paths of the example. Thicker lines are more likely. After a first event, a second one becomes more likely and more harmful." },
    ],
  },
  "statistics-of-extremes-pmrm": {
    output: [
      { file: "statistics-of-extremes-pmrm", width: 1511, height: 751,
        alt: "Histogram of 500 estimates around the true value; records without extremes sit to the left",
        caption: "Each estimate comes from a different record. Records that happen to miss the extreme range (red) lead to estimates that are too low." },
    ],
  },
  "systems-based-guiding-principles": {
    output: [
      { file: "systems-based-guiding-principles", width: 1512, height: 1151,
        alt: "Grid of ten principles against the tutorials that cover them",
        caption: "Where the series covers each principle. Principle 10 also applies to the series as a whole." },
    ],
  },
  "ts-sampling": {
    output: [
      { file: "ts-sampling", width: 1511, height: 751,
        alt: "Simulated NDVI with few clear images in the green season",
        caption: "Clear images are rare in the green, cloudy months, so their simple mean falls below the truth." },
    ],
  },
  "ts-decomposition": {
    intro: [
      { file: "ts-decomposition-map", width: 1301, height: 831,
        alt: "Map of Hawaii with Mauna Loa Observatory",
        caption: "The record comes from Mauna Loa, Hawaii, far from cities and forests. Base map: Natural Earth." },
    ],
    output: [
      { file: "ts-decomposition", width: 1511, height: 1111,
        alt: "CO₂ at Mauna Loa split into trend, season and remainder",
        caption: "The CO₂ record and its three parts. Each panel has its own scale: the season is a few ppm, the remainder about one." },
    ],
  },
  "ts-memory": {
    intro: [
      { file: "ts-memory-map", width: 1511, height: 687,
        alt: "Map of the Pacific with the Niño 1+2 region off Ecuador and Peru",
        caption: "The temperatures come from the Niño 1+2 region, off Ecuador and Peru. Base map: Natural Earth." },
    ],
    output: [
      { file: "ts-memory", width: 1511, height: 711,
        alt: "Bars of autocorrelation that fall to zero after about ten months",
        caption: "The correlation between a month and the months after it. The blue bars are the ones that the code adds up." },
    ],
  },
  "ts-trends": {
    output: [
      { file: "ts-trends", width: 1511, height: 711,
        alt: "False trend rates by memory, and years of data needed by noise",
        caption: "Left: with memory, the plain test finds far too many trends, and the correction helps only in part. Right: noise and memory both lengthen the wait." },
    ],
  },
  "ts-breaks": {
    intro: [
      { file: "ts-breaks-map", width: 734, height: 1111,
        alt: "Map of the Nile from Lake Victoria to Cairo with Aswan marked",
        caption: "The flow was measured at Aswan, in southern Egypt. Base map: Natural Earth." },
    ],
    output: [
      { file: "ts-breaks", width: 1511, height: 771,
        alt: "Yearly Nile flow with a sloping line and a two-level step after 1898",
        caption: "A line and a step through the same record. The step describes it better: about 1,098 before the change and 850 after." },
    ],
  },
  "ts-harmonics": {
    output: [
      { file: "ts-harmonics", width: 1511, height: 771,
        alt: "Simulated NDVI with a two-peak seasonal model; points fall below it in 2021",
        caption: "The model learns until 2020 and then judges new images. After the field is cleared in 2021, every image falls outside the band." },
    ],
  },
  "ts-links": {
    output: [
      { file: "ts-links", width: 1511, height: 751,
        alt: "Share of false links by memory, and correlation by lag before and after removing memory",
        caption: "Left: series with memory look related when they are not. The dashed line marks the expected 5%. Right: without memory, the first clear peak is at the real delay of two months." },
    ],
  },
  "ts-forecast": {
    output: [
      { file: "ts-forecast", width: 1511, height: 751,
        alt: "Forecast error by months ahead for three methods",
        caption: "Lower is better. Persistence wins for a few months, then becomes worse than the usual value of the month. The damped version is safer." },
    ],
  },
  "ts-capstone": {
    intro: [
      { file: "ts-capstone-map", width: 1191, height: 818,
        alt: "Map of the Ciénaga Grande de Santa Marta with the point used in the script",
        caption: "The example point, on the eastern edge of the Ciénaga Grande de Santa Marta. Base map: Natural Earth. Its shoreline is approximate, so check your point on a recent image." },
    ],
    output: [
      { file: "ts-capstone", width: 1511, height: 771,
        alt: "Simulated NDVI since 2014 with a drop in late 2022 that the model detects",
        caption: "What the second half of the script does, here on simulated images with a planted change in mid 2022. The alarm comes with the first three unusual images in a row." },
    ],
  },
  "nino-ocean": {
    intro: [
      { file: "nino-ocean-map", width: 1511, height: 687,
        alt: "Map of the Pacific with the Niño 3.4 and Niño 1+2 regions and Bogotá",
        caption: "The two regions. Our data comes from Niño 1+2, next to the coast. Base map: Natural Earth." },
    ],
    output: [
      { file: "nino-ocean", width: 1511, height: 751,
        alt: "Sea temperature anomaly off Peru from 1950 to 2010 with five strong events labelled",
        caption: "The record behind the example, with the five strongest events. The dashed line is the limit of 0.5 °C." },
    ],
  },
  "nino-heat": {
    output: [
      { file: "nino-heat", width: 1511, height: 771,
        alt: "Surface temperature against evaporation in a normal month and a drought",
        caption: "In a drought the countryside evaporates much less and heats up more than the city, so the gap shrinks from 8.0 to 4.2 °C. Illustrative values." },
    ],
  },
  "nino-trees": {
    output: [
      { file: "nino-trees", width: 1511, height: 773,
        alt: "Tree cover against surface temperature for all blocks and for neighbours only",
        caption: "Left: the hills are both greener and cooler, which exaggerates the effect. Right: among neighbours, the slope is close to the true −0.60 °C per 10 points. Simulated blocks." },
    ],
  },
  "nino-air": {
    intro: [
      { file: "nino-air-map", width: 1227, height: 1031,
        alt: "Map of Colombia with the Orinoco savannas and an arrow of smoke towards Bogotá",
        caption: "Smoke from fires in the Orinoco savannas can reach Bogotá. The arrow is schematic, and the area shows four Colombian departments. Base map: Natural Earth." },
    ],
    output: [
      { file: "nino-air", width: 1509, height: 691,
        alt: "Bars of PM2.5 for a normal month and four changes",
        caption: "Each push on its own, and all three together. The dashed line is the normal month." },
    ],
  },
  "nino-rain": {
    intro: [
      { file: "nino-rain-map", width: 953, height: 1151,
        alt: "Map of Ecuador with the coastal and the Amazon provinces, next to the Niño 1+2 box in the ocean",
        caption: "The two regions of this tutorial, and the part of the sea that matters most for the coast. Base map: Natural Earth." },
    ],
    output: [
      { file: "nino-rain", width: 1511, height: 1071,
        alt: "Yearly rain from 1981 to 2025: the coast has five very wet years, the Amazon has none",
        caption: "Five years stand out on the coast (green), and none in the Amazon. The strong El Niño of 2015–16 is not one of them. The dashed line is normal rain. Data: CHIRPS v2.0." },
    ],
  },
  "mapocho-mine-spill": {
    intro: [
      { file: "mapocho-map", width: 1351, height: 1452,
        alt: "Satellite map from Los Bronces mine in the snow down to Santiago, with the river gauge",
        caption: "From the mine to the city. The gauge at Los Almendros is the last check before Santiago. Image: Sentinel-2, 28 November 2026 (contains modified Copernicus data), processed by G. A. Olivares. Rivers: © OpenStreetMap contributors." },
      { file: "mapocho-satellite", width: 1511, height: 631,
        alt: "The mine in October under snow and in November with larger ponds",
        caption: "One month of snowmelt at the mine. The green pond in the pit about doubled, and a second one appeared. Contains modified Copernicus Sentinel data (2026), processed by G. A. Olivares." },
    ],
    output: [
      { file: "mapocho-river", width: 1511, height: 1031,
        alt: "Hourly conductivity and pH from 2 to 23 December with several pulses",
        caption: "What the gauge recorded. When conductivity rises sharply, the pH usually falls. Provisional data from the Chilean water authority (DGA)." },
      { file: "mapocho-samples", width: 1511, height: 831,
        alt: "Manganese against conductivity in samples, with two fitted lines and three test samples",
        caption: "The line that turns conductivity into manganese, and its test. The main test sample lies below the line, so our estimate of the mass is probably too high." },
    ],
  },
};
