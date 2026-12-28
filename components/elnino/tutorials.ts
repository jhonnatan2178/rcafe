// Texts and worked code of the El Niño in Colombia and Ecuador series.
import { Language, TutorialSection } from "../../types";

export const EL_NINO: TutorialSection[] = [
  {
    id: "nino-ocean",
    title: "01 - The Ocean: What El Niño Is and How It Is Measured",
    description: "Warm water, weak winds, and why the definition of \"normal\" matters, with 61 years of real sea temperatures.",
    language: Language.PYTHON,
    category: "El Niño in Colombia and Ecuador",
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
    category: "El Niño in Colombia and Ecuador",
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
<p>These are illustrative values from a simple energy balance, not measurements of Bogotá. Whether it happens in the real city is a question for data. So always report three numbers: the city, the countryside and the gap.</p>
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
    category: "El Niño in Colombia and Ecuador",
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
    category: "El Niño in Colombia and Ecuador",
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
<p>The <a href="https://colab.research.google.com/github/jhonnatan2178/rcafe/blob/main/notebooks/el-nino-bogota.ipynb" target="_blank" rel="noopener noreferrer">Bogotá workbook</a> does all four parts with real data: NOAA indices, Landsat, ERA5-Land, Sentinel-5P and ground stations. You need an Earth Engine project. <strong>It has been tested only with simulated data so far</strong>, so check its results before you use them.</p>`,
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
    id: "nino-rain",
    title: "05 - The Rain: Why the Coast of Ecuador Floods",
    description: "The same El Niño dries the Andes of Colombia and floods Guayaquil. 46 years of real rain show when, and why the label can mislead.",
    language: Language.PYTHON,
    category: "El Niño in Colombia and Ecuador",
    level: "Intermediate",
    createdAt: "2026-12-27",
    image: "/images/tutorials/nino-rain.svg",
    content: `<p>The same El Niño can dry the hills around Bogotá and flood the streets of Guayaquil. This part uses 46 years of rain over Ecuador, from satellites and rain gauges combined (CHIRPS). It is all real data.</p>
<h2>Why warm water brings rain here</h2>
<p>In most years, cold water off Peru and Ecuador cools the air above it. Cool air is heavy and does not rise, so few storms form. When the sea warms, the air above it becomes warm and wet, rises, and rains over the coast. The Colombian Andes often get the opposite, as the rising air moves away from them.</p>
<!--figure-->
<h2>Three things to notice</h2>
<ol><li><strong>The season decides.</strong> One extra degree in the sea goes with about 68 mm more rain per month from January to May, and only 9 mm from July to November. In the first months of the year the sea is already warm, so a little more is enough for storms. Two giant events pull these numbers up. Without 1982–83 and 1997–98 they are 48 and 4 mm.</li>
<li><strong>The label is not the rain.</strong> The El Niño of 2015–16 was one of the strongest in the central Pacific, yet the coast got 93% of its normal rain in 2016. In 2017 only the water near the coast was warm, and the coast got 158%. In 2025 there was no El Niño, and it got 150%. For floods in Ecuador, watch Niño 1+2, the box next to the coast.</li>
<li><strong>One country, two answers.</strong> The Amazon side of Ecuador hardly changed in 1983 and 1998 (104% and 98%). A national average would hide the flood.</li></ol>
<h2>And this year?</h2>
<p>An El Niño is under way as this is written, in December 2026. From September to November, the coast got almost three times its normal rain, the same as in 1997. That sounds alarming, but these are dry months: three times normal is 300 mm in three months, while February 1998 alone brought 800 mm. The heavy season starts in January.</p>
<p>This does not tell us that 1998 will repeat. The exercise shows why. For warnings, follow INAMHI, the weather service of Ecuador, and not a tutorial.</p>
<h2>What these data cannot show</h2>
<ul><li><strong>They are averages of six provinces.</strong> A single town can get far more rain, or far less.</li>
<li><strong>Rain is not a flood.</strong> Rivers, tides, drains and where people live decide the damage.</li>
<li><strong>Satellites miss some extreme rain.</strong> For a design or a study, compare them with rain gauges.</li></ul>`,
    codeSnippet: `import numpy as np, pandas as pd, statsmodels.api as sm

# REAL DATA: mean rainfall over the coast and the Amazon of Ecuador, mm per month (CHIRPS, 1981-2026)
rain = pd.read_csv("https://raw.githubusercontent.com/jhonnatan2178/rcafe/main/notebooks/data/ecuador-rain.csv", index_col="month", parse_dates=True)
base = rain.loc["1991":"2020"]
normal = base.groupby(base.index.month).mean()               # the usual rain of each calendar month

print("1. Whole years, in % of normal")
years = 100*rain.groupby(rain.index.year).sum()/normal.sum()
for year, what in ((1983, "strong El Nino"), (1998, "strong El Nino"), (2016, "strong El Nino"), (2017, "coast warm, Pacific not"), (2025, "no El Nino")):
    print(f"   {year}  coast {years.coast[year]:4.0f}   amazon {years.amazon[year]:4.0f}   {what}")

print("2. Extra rain on the coast for each extra degree in the sea (1981-2010)")
sst = sm.datasets.elnino.load_pandas().data.set_index("YEAR").stack()
sst.index = pd.date_range("1950-01", periods=len(sst), freq="MS")
both = rain.join(sst.rename("sea"), how="inner")
extra = both - both.groupby(both.index.month).transform("mean")
for name, months in (("January to May", range(1, 6)), ("July to November", range(7, 12))):
    e = extra[extra.index.month.isin(months)]
    print(f"   {name:17s} {np.polyfit(e.sea, e.coast, 1)[0]:3.0f} mm per month")

print("3. September to November 2026, in % of normal")
now = 100*rain.loc["2026-09":"2026-11"].sum()/normal.loc[9:11].sum()
print(f"   coast {now.coast:.0f}, amazon {now.amazon:.0f}")`,
  },
];
