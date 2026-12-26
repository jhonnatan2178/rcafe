// Texts and worked code of the El Niño in Bogotá series.
import { Language, TutorialSection } from "../../types";

export const EL_NINO: TutorialSection[] = [
  {
    id: "nino-ocean",
    title: "01 - The Ocean: What El Niño Is and How It Is Measured",
    description: "Warm water, weak winds, and why the definition of \"normal\" matters, with 61 years of real sea temperatures.",
    language: Language.PYTHON,
    category: "El Niño in Bogotá",
    level: "Beginner",
    createdAt: "2026-12-24",
    image: "/images/tutorials/nino-ocean.svg",
    content: `<p>In normal years, the trade winds push warm surface water west across the Pacific, and cold water rises along the coast of Peru. During El Niño the winds weaken. The warm water spreads east, the cold water stops rising, and the rain follows the warmth. The weaker the winds, the warmer the east, and the warmer the east, the weaker the winds. This loop is why a small start can grow for months.</p>
<h2>Where to measure</h2>
<ul><li><strong>Niño 3.4</strong>, in the central Pacific (5°N–5°S, 170°W–120°W), is the box that most agencies use to declare an event.</li>
<li><strong>Niño 1+2</strong>, off Peru and Ecuador, warms strongly in some events and hardly in others. The figure and the code use it, because its data come with Python. Do not read it as the official index.</li></ul>
<!--figure-->
<h2>Two official indices</h2>
<p>The <strong>ONI</strong> is the three-month mean of the anomaly in Niño 3.4. An anomaly is the difference from a normal period of 30 years. But the whole ocean is warming, so a fixed normal makes recent events look stronger than old ones.</p>
<p>The <strong>RONI</strong> subtracts the warming of the whole tropical ocean and rescales the result. NOAA has used it for its official status since February 2026. Older studies use the ONI, so check which one you are reading.</p>
<p>The code shows the problem with real data. In the same ocean, 34% of the months count as warm against the normal of 1950–1979, and only 19% against 1981–2010.</p>
<h2>What it means for Colombia</h2>
<p>In the Colombian Andes, El Niño usually brings less rain, lower rivers and drier soils (Poveda and others, 2011). The effect is strongest from December to February and weaker from March to May. It arrives earlier and stronger in the western Andes than in the eastern range, where Bogotá is.</p>
<p>"Usually" matters. Each event is different, and Bogotá is also warming for other reasons. To measure the link, remove the season and the trend first, as in <a href="/tutorial/ts-links">Rain and NDVI: Lags and False Links</a>.</p>`,
    codeSnippet: `import numpy as np, pandas as pd
import statsmodels.api as sm

# REAL DATA: sea temperature off Peru (Nino 1+2), 1950-2010, included in statsmodels
sst = sm.datasets.elnino.load_pandas().data.set_index("YEAR")
months = pd.date_range("1950-01-01", periods=sst.size, freq="MS")

def anomaly(first, last):
    """Difference from the usual value of each calendar month, as a three-month mean."""
    a = (sst - sst.loc[first:last].mean()).stack().values
    return pd.Series(a, months).rolling(3, center=True).mean()

def warm_events(x, limit=0.5, length=5):
    """Runs of at least \`length\` three-month means at or above the limit."""
    warm = x >= limit
    runs = x[warm].groupby((~warm).cumsum()[warm])
    return [(r.index[0], len(r), r.max()) for _, r in runs if len(r) >= length]

x = anomaly(1950, 2010)
events = sorted(warm_events(x), key=lambda e: -e[2])
print(f"{len(events)} warm events in 61 years. The five strongest:")
for start, n, peak in events[:5]:
    print(f"  from {start:%Y-%m}, {n:2d} months, peak {peak:+.1f} C")

# The same ocean, measured against two different "normal" periods
for first, last in ((1950, 1979), (1981, 2010)):
    a = anomaly(first, last)
    print(f"Normal = {first}-{last}: {100*(a >= .5).sum()/a.notna().sum():.0f}% of all months count as warm")`,
  },
  {
    id: "nino-heat",
    title: "02 - Heat Islands: Hot Ground, Hot Air and Drought",
    description: "Why cities heat up, what a satellite really sees, and why a drought can shrink the heat island while everyone gets hotter.",
    language: Language.PYTHON,
    category: "El Niño in Bogotá",
    level: "Intermediate",
    createdAt: "2026-12-24",
    image: "/images/tutorials/nino-heat.svg",
    content: `<p>A field cools itself by evaporating water. Asphalt cannot, so nearly all the energy it receives becomes heat. Walls also trap that heat between buildings and release it at night. The result is a city warmer than the land around it: a heat island.</p>
<h2>Two islands, not one</h2>
<ul><li><strong>Surface heat island:</strong> the temperature of roofs, streets and tree tops. Satellites see this one. It is usually largest on sunny days.</li>
<li><strong>Air heat island:</strong> the temperature that people feel. Weather stations measure it. It is usually clearest at night.</li></ul>
<p>Landsat passes over Bogotá at about 10 in the morning. Its map shows which surfaces heat up fastest. It does not show which neighbourhoods have the hottest nights.</p>
<!--figure-->
<h2>Does El Niño make the island worse?</h2>
<p>Not necessarily. In a drought the grass outside the city dries out and stops evaporating, so the countryside heats up more than the city does. In the example, both get hotter and the difference between them falls from 8.0 to 4.2 °C. A report that gives only the difference would call this an improvement.</p>
<p>These are illustrative values from a simple energy balance, not measurements of Bogotá. The <a href="/tutorial/nino-results">results</a> show what the real city does. Always report three numbers: the city, the countryside and the gap.</p>
<h2>Mapping Bogotá fairly</h2>
<ol><li><strong>Compare at the same height.</strong> The eastern hills are cooler mostly because they are higher. Use rural ground of the Sabana at a similar height as the reference.</li>
<li><strong>Look for groups.</strong> One very hot pixel may be a metal roof. The Gi* score in the exercise finds clusters of hot pixels.</li>
<li><strong>Check with stations.</strong> A technical note by Alzate and others, based on air temperature, names Bosa, Ciudad Bolívar, Los Mártires, Tunjuelito and Rafael Uribe Uribe as the localities with the strongest effect, between 1.5 and 2.3 °C.</li></ol>`,
    codeSnippet: `# Why does dry ground get hot? A small energy balance (illustrative values, not measurements)
ENERGY = 450          # W/m2 that the surface has to get rid of on a clear morning
RESISTANCE = 40       # s/m, how hard it is for heat to leave the surface
AIR = 905             # J/m3/K, heat capacity of air at the height of Bogota

def surface_minus_air(evaporation, energy=ENERGY):
    """\`evaporation\` is the share of the energy used to evaporate water. The rest heats the air."""
    return energy*(1 - evaporation)*RESISTANCE/AIR

print("                 city   countryside   heat island")
for name, city, rural, energy in (("Normal month", .20, .60, 450), ("Drought", .15, .35, 475)):
    c, r = surface_minus_air(city, energy), surface_minus_air(rural, energy)
    print(f"{name:14s} {c:5.1f} C {r:10.1f} C {c - r:11.1f} C")`,
  },
  {
    id: "nino-trees",
    title: "03 - Trees: How Much Do They Really Cool?",
    description: "Shade and transpiration, the difference between surface and air, and a fair way to compare blocks with and without trees.",
    language: Language.PYTHON,
    category: "El Niño in Bogotá",
    level: "Intermediate",
    createdAt: "2026-12-24",
    image: "/images/tutorials/nino-trees.svg",
    content: `<p>Trees cool a street in two ways. Their shade keeps the sun off the ground, and their leaves evaporate water, which uses up heat. Grass does only the second, and only while it has water.</p>
<h2>Surface and air are not the same number</h2>
<p>A thesis on Bogotá (Quintana Linares, 2025) studied tree patches of at least 900 m². It found a cooling of 1.76 °C at the surface, seen by Landsat, and 0.11 °C in the air at night, measured by stations. The first is 16 times the second.</p>
<p>Both can be right. They describe different things, at different hours. But a headline that says "trees cool Bogotá by 2 degrees" is about roofs and grass, and not about what people feel. The shade itself also helps people directly, and neither number shows that.</p>
<!--figure-->
<h2>A fair comparison</h2>
<p>Compare all the leafy blocks of Bogotá with all the bare ones, and you also compare the foot of the hills with the west of the city. Leafy blocks tend to stand higher, where it is cooler anyway. In the simulated city, this doubles the apparent effect of trees: −1.38 °C instead of the true −0.60.</p>
<p>The repair is simple. Compare each block only with others in the same 2 km square, where the height and the weather are nearly the same. The simulation then gives −0.57, close to the truth.</p>
<p>This does not solve everything. If crowded blocks have both fewer trees and more traffic, the comparison is wrong again, as the exercise shows. You then need a map of what differs, such as building density.</p>
<h2>During El Niño</h2>
<p>Trees that lack water close their leaf pores and cool less by evaporation. They still give shade, and their roots reach deeper than grass. So a park of dry grass can lose most of its cooling in a drought, while a row of healthy trees keeps part of it.</p>`,
    codeSnippet: `import numpy as np
rng = np.random.default_rng(1)

# A simulated city: 200 squares of 2 km, 40 blocks in each. TRUE effect: -0.60 C per 10 points of tree cover
TRUE = -0.60
square = np.repeat(np.arange(200), 40)
hills = rng.uniform(0, 1, 200)[square]                            # 1 = next to the eastern hills
trees = np.clip(4 + 18*hills + rng.normal(0, 7, len(square)), 0, None)      # leafier near the hills
surface = 30 - 4*hills + TRUE*trees/10 + rng.normal(0, 1.2, len(square))    # cooler there anyway: it is higher

slope = lambda x, y: 10*np.polyfit(x, y, 1)[0]
def within(v):
    """Subtract the mean of each square, so that only neighbours are compared."""
    return v - (np.bincount(square, v)/np.bincount(square))[square]

print(f"True effect:                {TRUE:+.2f} C per 10 points of tree cover")
print(f"All blocks of the city:     {slope(trees, surface):+.2f} C   <- also counts the hills")
print(f"Only neighbouring blocks:   {slope(within(trees), within(surface)):+.2f} C")

# Uncertainty: resample whole squares, because neighbours are not independent
x, y = within(trees).reshape(200, 40), within(surface).reshape(200, 40)
boot = []
for _ in range(1000):
    i = rng.integers(0, 200, 200); boot.append(slope(x[i].ravel(), y[i].ravel()))
print(f"95% interval:               {np.percentile(boot, 2.5):+.2f} to {np.percentile(boot, 97.5):+.2f} C")`,
  },
  {
    id: "nino-air",
    title: "04 - The Air: Smoke, Rain and Mixing",
    description: "El Niño pushes air pollution in both directions. A simple box model shows why, and which sensors can tell.",
    language: Language.PYTHON,
    category: "El Niño in Bogotá",
    level: "Advanced",
    createdAt: "2026-12-24",
    image: "/images/tutorials/nino-air.svg",
    content: `<p>Does El Niño make the air of Bogotá worse? There are good reasons for yes and for no, and they act at the same time.</p>
<h2>Reasons for worse air</h2>
<ul><li><strong>Less rain.</strong> Rain washes particles out of the air.</li>
<li><strong>More smoke.</strong> Fires in the savannas of the Orinoco send particles to Bogotá, mostly in the dry season of the first months of the year. El Niño influences how long and how dry that season is (Rincón-Riveros and others, 2020).</li></ul>
<h2>Reasons for cleaner air</h2>
<ul><li><strong>Deeper mixing.</strong> A warmer surface stirs the air through a deeper layer, so the same emissions are diluted more.</li></ul>
<p>One study compared February 2010, during El Niño, with February 2009, a neutral month (Saldarriaga Orozco, 2012). The El Niño month was about 2.5 °C warmer, which should favour ozone. Yet ozone did not change significantly. The author's explanation is a mixed layer about 24% deeper.</p>
<!--figure-->
<h2>The city as a box</h2>
<p>Think of the city as a box. Traffic and industry fill it, wind and rain empty it, and the lid is the height to which the air mixes. In the example, deeper mixing alone lowers PM2.5 by 14%, and smoke alone raises it by 18%. Together with less rain the result is +7%. NO₂, which comes mostly from local traffic, falls by 19%.</p>
<p>So the answer can differ between pollutants in the same month. The values are illustrative, and the lesson is the direction of each push and not its size.</p>
<h2>Which sensor answers what</h2>
<ul><li><strong>Satellites</strong> (Sentinel-5P) see NO₂ and smoke in the whole column of air, about once a day, since 2018. When the lid rises, the column stays the same although the street gets cleaner.</li>
<li><strong>Official stations</strong> measure what people breathe, every hour, and their records are longer.</li>
<li><strong>Low-cost sensors</strong> fill the gaps between stations, after a correction for humidity. The exercise does one.</li></ul>
<p>El Niño comes every few years, so a record from 2018 holds very few events. Count the events and not the months, as in <a href="/tutorial/ts-memory">Memory: Why 732 Months Can Be Worth 72</a>.</p>
<h2>Take it to real data</h2>
<p>The <a href="https://colab.research.google.com/github/jhonnatan2178/rcafe/blob/main/notebooks/el-nino-bogota.ipynb" target="_blank" rel="noopener noreferrer">Bogotá workbook</a> does all four parts with real data: NOAA indices, Landsat, ERA5-Land, Sentinel-5P and ground stations. You need an Earth Engine project. The results are in <a href="/tutorial/nino-results">What the Data Say About Bogotá</a>.</p>`,
    codeSnippet: `# The air over a city as a box: pollution goes in, wind and rain take it out (illustrative values)
def box(mixing=1200, rainy_hours=.10, smoke=2.0, wind=1.5, street=4320, regional=3.0, washed=True):
    """Mean concentration, ug/m3. mixing: depth of the mixed layer, m. street: emissions, ug/m2/h."""
    wind_loss = wind*3600/20_000                       # per hour, for a city 20 km wide
    rain_loss = .30*rainy_hours if washed else 0       # rain removes particles, but hardly any NO2
    return street/(mixing*(wind_loss + rain_loss)) + regional + smoke

normal = box()
print(f"PM2.5, normal month                 {normal:5.1f} ug/m3")
for name, change in (("deeper mixing (+24%)", dict(mixing=1200*1.24)), ("half of the rain", dict(rainy_hours=.05)),
                     ("more savanna smoke", dict(smoke=5.0)), ("all three together", dict(mixing=1200*1.24, rainy_hours=.05, smoke=5.0))):
    c = box(**change); print(f"  with {name:22s}         {c:5.1f}  ({100*(c/normal - 1):+.0f}%)")

gas = dict(washed=False, regional=0, smoke=0)          # NO2 comes mostly from the streets of the city
print(f"NO2 with deeper mixing: {100*(box(mixing=1200*1.24, **gas)/box(**gas) - 1):+.0f}%")`,
  },
  {
    id: "nino-results",
    title: "05 - Results: What the Data Say About Bogotá",
    description: "Real results from December 2026: maps, warming, rain, heat islands, trees and air, and which answers hold up.",
    language: Language.PYTHON,
    category: "El Niño in Bogotá",
    level: "Intermediate",
    createdAt: "2026-12-26",
    image: "/images/tutorials/nino-results.svg",
    content: `<p>The first four tutorials explain what El Niño <em>could</em> do to Bogotá. Here are the results from real data, computed on 26 December 2026 with the workbook of this series. Each number comes with its uncertainty, because half of the lesson is knowing which ones to trust.</p>
<h2>The ocean: first or fourth of five?</h2>
<img src="/images/nino/ocean-map.webp" width="909" height="426" loading="lazy" alt="Map of the tropical Pacific in December 2026, with water more than 4 degrees warmer than normal from the central Pacific to Peru">
<p>Compare the five events of the chart, and both answers are in the official data. In October 2026 the ONI was +2.73 °C, above the peaks of 2015 (2.59) and 1997 (2.37). The RONI, which removes the warming of the whole tropical ocean, was +2.15 °C, still below 1982 (2.40), 1997 (2.28) and 2015 (2.25). The event had not finished, so its peak may be higher.</p>
<img src="/images/nino/oni-roni.webp" width="1013" height="392" loading="lazy" alt="ONI and RONI curves of five El Niño events. The 2026 event is the highest in the ONI, and similar to 1982, 1997 and 2015 in the RONI">
<h2>What is solid: warmer and drier</h2>
<p>For each +1 °C of ONI, Bogotá is 0.45 °C warmer and gets 11.6% less rain two months later. The intervals are narrow, and the answer hardly moves when we use the RONI, remove 2015–16 or remove 2026.</p>
<img src="/images/nino/climate-link.webp" width="994" height="379" loading="lazy" alt="Effect on temperature and rain in Bogotá from 0 to 6 months after the ocean signal. Temperature is always above zero and rain always below">
<!--figure-->
<h2>What is likely, but not proven: a smaller heat island</h2>
<p>The gap between city and countryside shrinks by 0.68 °C per °C of ONI. Nobody got cooler: the countryside warmed by 1.44 °C and the city by about 0.76, although the interval of the city still touches zero. This is what <a href="/tutorial/nino-heat">Heat Islands</a> predicted for a drought.</p>
<img src="/images/nino/heat-gap.webp" width="908" height="358" loading="lazy" alt="City minus countryside surface temperature by month from 2014 to 2026. The two lowest values are from the El Niño of 2015 and 2016">
<p>But look at the dark red points of 2015–16. Without that single event the interval includes zero (−0.98 to +0.01), and without 2026 it does too. There are only 51 usable satellite scenes in 13 years. So this is a good hypothesis, and not yet a result to build a policy on.</p>
<h2>Where the city is hottest</h2>
<img src="/images/nino/heat-map.webp" width="1295" height="884" loading="lazy" alt="Two maps of Bogotá. Left: surface temperature minus the rural reference, hottest in the west and centre-south and coolest in the eastern hills. Right: hot spots, mostly in Puente Aranda, Engativá, Fontibón and Kennedy">
<p>The largest hot spots are near Puente Aranda, Kennedy, Engativá, Tunjuelito and Fontibón, between 8 and 9.5 °C above rural ground at a similar height. Tree cover in the ten largest is about 1% or less. The names are the nearest label on the map, not exact boundaries. The map shows roofs and streets at about 10 in the morning, not the air at night, and large metal roofs can confuse the sensor.</p>
<h2>Trees</h2>
<img src="/images/nino/trees.webp" width="1198" height="407" loading="lazy" alt="Left: blocks with more tree cover are cooler than their neighbours, up to 3.7 degrees. Right: treeless blocks close to trees are up to 1.8 degrees cooler than those 420 to 600 metres away">
<p>Comparing only neighbours, 10 points more tree cover go with a surface 0.75 °C cooler (0.70 to 0.79). The simple comparison of the whole city gives 1.14 °C, so about a third of it was not the trees. Built blocks without trees are also cooler when trees are near: about 1.8 °C within 60 m, fading after some 300 m.</p>
<p>This is an association at the surface. As <a href="/tutorial/nino-trees">Trees</a> explains, the air cools much less.</p>
<h2>What these data cannot tell: the air</h2>
<table><thead><tr><th>Per +1 °C of ONI</th><th>Effect</th><th>95% interval</th></tr></thead><tbody>
<tr><td>PM2.5, 18 stations</td><td>−0.1%</td><td>−22% to +29%</td></tr>
<tr><td>Ozone, 15 stations</td><td>+4.3%</td><td>−5% to +14%</td></tr>
<tr><td>NO₂, satellite</td><td>−4.1%</td><td>−16% to +10%</td></tr>
<tr><td>Fires in the Orinoco</td><td>+19%</td><td>−5% to +48%</td></tr></tbody></table>
<p>Every interval includes zero. That does not mean "no effect". The PM2.5 record starts in 2016 and is worth only about four independent years, so it could hide a large change in either direction. The exercise shows how large.</p>
<p>We also left out the satellite smoke index. It jumps in the middle of 2021, which looks like a change in the data processing. It is a real example of <a href="/tutorial/ts-breaks">a step that is not a trend</a>.</p>
<h2>How it was done</h2>
<p>Air temperature and rain come from ERA5-Land (cells of about 11 km) since 1990, surface temperature from Landsat 8 and 9, trees from ESA WorldCover 2021, and air quality from Sentinel-5P and the reference stations in OpenAQ. The model removes the season and the long trend, and leaves out one year at a time to measure the uncertainty. You can repeat everything with the <a href="https://colab.research.google.com/github/jhonnatan2178/rcafe/blob/main/notebooks/el-nino-bogota.ipynb" target="_blank" rel="noopener noreferrer">Bogotá workbook</a>. Results will change a little as new data arrive.</p>`,
    codeSnippet: `import numpy as np

# Results of the Bogota workbook, run on 26 December 2026: effect per +1 C of ONI and its 95% interval
RESULTS = {"Air temperature, C":  (0.45, 0.38, 0.51),
           "Rain, % of normal":   (-11.62, -15.09, -8.15),
           "Heat island, C":      (-0.68, -1.25, -0.11)}
STRONGEST_BEFORE = 2.59                                 # ONI peak of 2015-16

def expected(oni):
    print(f"ONI {oni:+.2f} C")
    for name, r in RESULTS.items():
        mid, a, b = (oni*v for v in r)
        print(f"  {name:20s} {mid:+6.1f}  ({min(a, b):+.1f} to {max(a, b):+.1f})")
    if oni > STRONGEST_BEFORE: print("  Careful: stronger than any event since 1990, so this goes beyond the data")

expected(1.0)
expected(2.73)                                          # October 2026`,
  },
];
