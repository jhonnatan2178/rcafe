// Outputs, quizzes, exercises and references for the El Niño in Colombia and Ecuador series.
// Every output was produced by running the code shown next to it.
import type { Extra } from "../series/SeriesTutorial";

export const EXTRAS: Record<string, Extra> = {
  "nino-ocean": {
    "output": "16 warm events in 61 years. The five strongest:\n  from 1982-07, 17 months, peak +4.3 C\n  from 1997-03, 19 months, peak +4.2 C\n  from 1972-02, 13 months, peak +2.4 C\n  from 1957-03, 16 months, peak +2.3 C\n  from 1991-07, 12 months, peak +2.0 C\nNormal = 1950-1979: 34% of all months count as warm\nNormal = 1981-2010: 19% of all months count as warm",
    "quiz": [
      {
        "q": "Why did NOAA move from the ONI to the RONI?",
        "options": [
          "Because the whole ocean is warming, not only the Pacific",
          "Because the old index was measured in the wrong ocean",
          "Because El Niño events have become shorter than before"
        ],
        "answer": 0,
        "why": "A fixed normal period mixes El Niño with the general warming. The relative index separates them."
      },
      {
        "q": "The sea off Peru is 2 °C warmer than usual. Is it officially El Niño?",
        "options": [
          "Yes, because that is where the name comes from",
          "Yes, because 2 °C is above the limit of 0.5 °C",
          "Not by itself, since agencies look at Niño 3.4"
        ],
        "answer": 2,
        "why": "Niño 1+2 can warm while the central Pacific does not. Peru calls that a coastal El Niño."
      }
    ],
    "exercise": {
      "title": "Take the background away",
      "task": "NOAA's relative index subtracts the warming of the whole tropical ocean. We have no tropical mean in this dataset, so remove a straight line instead. Compare the share of warm months before and after 1980, with and without the line. What could go wrong with this shortcut?",
      "solution": "import numpy as np, statsmodels.api as sm\nsst = sm.datasets.elnino.load_pandas().data.set_index(\"YEAR\")\na = (sst - sst.mean()).stack().values\nt = np.arange(len(a)); flat = a - np.polyval(np.polyfit(t, a, 1), t)\nhalf = 30*12                                                     # January 1980\nfor name, x in ((\"as measured\", a), (\"line removed\", flat)):\n    print(f\"{name:13s} warm months before 1980: {100*np.mean(x[:half] >= .5):.0f}%, after: {100*np.mean(x[half:] >= .5):.0f}%\")",
      "output": "as measured   warm months before 1980: 21%, after: 33%\nline removed  warm months before 1980: 25%, after: 25%",
      "note": "The apparent increase after 1980 disappears, so it came from the slow warming. The shortcut has a price: a line also removes real change in El Niño itself, if there is any, and a few strong events near the end of the record can tilt it."
    },
    "refs": [
      {
        "text": "Poveda, G., Álvarez, D. M., & Rueda, Ó. A. (2011). Hydro-climatic variability over the Andes of Colombia associated with ENSO. Climate Dynamics, 36, 2233–2249.",
        "doi": "10.1007/s00382-010-0931-y"
      },
      {
        "text": "L'Heureux, M. L., et al. (2024). A relative sea surface temperature index for classifying ENSO events in a changing climate. Journal of Climate. Free copy: repository.library.noaa.gov/view/noaa/67067."
      },
      {
        "text": "National Weather Service (2026). Public Information Statement 26-05: Relative Oceanic Niño Index, effective February 1, 2026."
      },
      {
        "text": "NOAA ERSST v3b, Niño 1+2 region, 1950–2010. Data used in the example, from the statsmodels package (elnino)."
      }
    ]
  },
  "nino-heat": {
    "output": "                 city   countryside   heat island\nNormal month    15.9 C        8.0 C         8.0 C\nDrought         17.8 C       13.6 C         4.2 C",
    "quiz": [
      {
        "q": "In a drought, the gap between city and countryside shrinks. What does that tell you?",
        "options": [
          "The city has become cooler than it was before",
          "The countryside may have warmed more than the city",
          "The satellite needs a new calibration that month"
        ],
        "answer": 1,
        "why": "Dry grass heats up quickly. Look at the city, the countryside and the gap separately."
      },
      {
        "q": "A Landsat map shows a very hot industrial block at 10 in the morning. What do you know?",
        "options": [
          "Its surfaces are hot at that hour",
          "Its residents have the hottest nights",
          "Its air is the most polluted in the city"
        ],
        "answer": 0,
        "why": "Surface and air are different, and so are morning and night. Stations are needed for the rest."
      }
    ],
    "exercise": {
      "title": "Hot spot or hot roof?",
      "task": "A map always has a few very hot pixels. A hot spot is a group of them. Simulate a city of 100 × 100 pixels with random noise, one warm district and 50 isolated hot roofs. Compute the Getis–Ord Gi* score, which compares each neighbourhood with the whole city. Does it find the district and ignore the roofs?",
      "solution": "import numpy as np\nfrom scipy import ndimage\nrng = np.random.default_rng(0)\ncity = rng.normal(8, 1.5, (100, 100))                            # degrees above the countryside\ncity[60:80, 20:40] += 2                                          # a warm district\nroofs = rng.integers(0, 50, 50), rng.integers(0, 100, 50); city[roofs] += 8\n\ndef getis_ord(a, r=3):\n    yy, xx = np.mgrid[-r:r+1, -r:r+1]; w = (xx**2 + yy**2 <= r*r).astype(float); n = a.size\n    k = ndimage.convolve(np.ones_like(a), w, mode=\"constant\")\n    s = ndimage.convolve(a, w, mode=\"constant\")\n    return (s - a.mean()*k)/(a.std()*np.sqrt((n*k - k**2)/(n - 1)))\n\nhottest = city > np.percentile(city, 98)\ncluster = getis_ord(city) > 3.5\ninside = np.zeros_like(cluster); inside[60:80, 20:40] = True\nprint(f\"Hottest 2% of pixels: {100*hottest[inside].sum()/hottest.sum():.0f}% lie in the warm district\")\nprint(f\"Gi* hot spots:        {100*cluster[inside].sum()/cluster.sum():.0f}% lie in it, and they cover {100*cluster[inside].mean():.0f}% of it\")",
      "output": "Hottest 2% of pixels: 32% lie in the warm district\nGi* hot spots:        98% lie in it, and they cover 92% of it",
      "note": "The hottest pixels are mostly isolated roofs. The cluster score finds the district and ignores nearly all of them. It depends on the neighbourhood size and the limit, so report both."
    },
    "refs": [
      {
        "text": "Voogt, J. A., & Oke, T. R. (2003). Thermal remote sensing of urban climates. Remote Sensing of Environment, 86(3), 370–384.",
        "doi": "10.1016/S0034-4257(03)00079-8"
      },
      {
        "text": "Alzate, D. F., et al. Arbolado urbano y efecto isla de calor en la ciudad de Bogotá (technical note). Observatorio Ambiental de Bogotá: oab.ambientebogota.gov.co/descargar/29103."
      },
      {
        "text": "Quintana Linares, A. M. (2025). Variaciones de las islas de calor y su relación con el arbolado urbano en Bogotá usando imágenes satelitales y análisis espaciales. MSc thesis, Universidad Nacional de Colombia."
      }
    ]
  },
  "nino-trees": {
    "output": "True effect:                -0.60 C per 10 points of tree cover\nAll blocks of the city:     -1.38 C   <- also counts the hills\nOnly neighbouring blocks:   -0.57 C\n95% interval:               -0.61 to -0.53 C",
    "quiz": [
      {
        "q": "Trees cool the surface by 1.76 °C and the night air by 0.11 °C. Which number is wrong?",
        "options": [
          "The first, because satellites always overestimate",
          "The second, because stations are placed too high",
          "Neither, because they measure different things"
        ],
        "answer": 2,
        "why": "One is the skin of the city in the morning, the other is air at night."
      },
      {
        "q": "Why compare blocks only inside the same 2 km square?",
        "options": [
          "It keeps height and weather nearly equal",
          "It makes the computation run much faster",
          "It gives more blocks for the comparison"
        ],
        "answer": 0,
        "why": "In the simulation, comparing the whole city doubles the apparent effect of trees."
      }
    ],
    "exercise": {
      "title": "What the method cannot see",
      "task": "Comparing neighbours removes everything that is the same inside a square. Now add something that differs inside it: in crowded blocks there are fewer trees and more heat from traffic and dark roofs. Does the neighbour comparison still find −0.60? What would you need to repair it?",
      "solution": "import numpy as np\nrng = np.random.default_rng(1)\nsquare = np.repeat(np.arange(200), 40)\ncrowded = rng.uniform(0, 1, len(square))                          # differs from block to block\ntrees = np.clip(18 - 12*crowded + rng.normal(0, 6, len(square)), 0, None)\nsurface = 30 + 2*crowded - .60*trees/10 + rng.normal(0, 1.2, len(square))\nwithin = lambda v: v - (np.bincount(square, v)/np.bincount(square))[square]\nT, C, Y = within(trees)/10, within(crowded), within(surface)\nprint(f\"Neighbours only:            {np.polyfit(T, Y, 1)[0]:+.2f} C per 10 points\")\nprint(f\"Also adjusting for crowding:{np.linalg.lstsq(np.column_stack([T, C]), Y, rcond=None)[0][0]:+.2f} C per 10 points\")",
      "output": "Neighbours only:            -1.05 C per 10 points\nAlso adjusting for crowding:-0.60 C per 10 points",
      "note": "No. It gives −1.05, almost twice the truth, because crowding differs from block to block inside the square. It is repaired only if you can measure crowding. With real data, some difference will always stay hidden, so call the result an association."
    },
    "refs": [
      {
        "text": "Quintana Linares, A. M. (2025). Variaciones de las islas de calor y su relación con el arbolado urbano en Bogotá usando imágenes satelitales y análisis espaciales. MSc thesis, Universidad Nacional de Colombia."
      },
      {
        "text": "Alzate, D. F., et al. Arbolado urbano y efecto isla de calor en la ciudad de Bogotá (technical note). Observatorio Ambiental de Bogotá: oab.ambientebogota.gov.co/descargar/29103."
      },
      {
        "text": "Krayenhoff, E. S., et al. (2021). Cooling hot cities: A systematic and critical review of the numerical modelling literature. Environmental Research Letters, 16, 053007.",
        "doi": "10.1088/1748-9326/abdcf1"
      }
    ]
  },
  "nino-air": {
    "output": "PM2.5, normal month                  17.0 ug/m3\n  with deeper mixing (+24%)            14.7  (-14%)\n  with half of the rain                17.6  (+4%)\n  with more savanna smoke              20.0  (+18%)\n  with all three together              18.2  (+7%)\nNO2 with deeper mixing: -19%",
    "quiz": [
      {
        "q": "The mixed layer gets deeper and emissions stay the same. What happens?",
        "options": [
          "The street gets cleaner, and the column stays similar",
          "The column gets cleaner, and the street stays similar",
          "The street and the column both get more polluted"
        ],
        "answer": 0,
        "why": "The same mass is spread through more air. A satellite that sees the whole column can miss it."
      },
      {
        "q": "Your satellite record since 2018 has 90 months. How much evidence on El Niño is that?",
        "options": [
          "Ninety independent observations of the effect",
          "Only as much as the few events that it contains",
          "None, as satellites cannot see El Niño at all"
        ],
        "answer": 1,
        "why": "Months in one event repeat each other. Count events."
      }
    ],
    "exercise": {
      "title": "Correct a low-cost sensor",
      "task": "Cheap particle sensors read too high in humid air. Simulate two weeks of hourly values next to an official station: the sensor overestimates more when the humidity is high. Fit official = a + b·sensor + c·humidity on the first week and test it on the second.",
      "solution": "import numpy as np\nrng = np.random.default_rng(3); n = 336\nofficial = np.clip(18 + 6*np.sin(2*np.pi*np.arange(n)/24) + rng.normal(0, 5, n), 2, None)\nhumidity = np.clip(75 + 15*np.cos(2*np.pi*np.arange(n)/24) + rng.normal(0, 6, n), 30, 98)\nsensor = official*(1 + .8*((humidity - 50)/50).clip(0)) + rng.normal(0, 2, n)\nfirst, second = slice(0, 168), slice(168, n)\nA = np.column_stack([np.ones(n), sensor, humidity])\nc = np.linalg.lstsq(A[first], official[first], rcond=None)[0]\nerror = lambda p: np.sqrt(np.mean((p[second] - official[second])**2))\nprint(f\"Second week, error of the raw sensor:       {error(sensor):.1f} ug/m3 (mean bias {np.mean(sensor[second] - official[second]):+.1f})\")\nprint(f\"Second week, error after the correction:    {error(A @ c):.1f} ug/m3 (mean bias {np.mean((A @ c)[second] - official[second]):+.1f})\")",
      "output": "Second week, error of the raw sensor:       9.0 ug/m3 (mean bias +7.6)\nSecond week, error after the correction:    1.7 ug/m3 (mean bias +0.2)",
      "note": "The correction learned in one week works in the next, because the conditions were alike. After a change of season, or during a smoke episode, check it again beside the official station."
    },
    "refs": [
      {
        "text": "Rincón-Riveros, J. M., et al. (2020). Long-term brown carbon and smoke tracer observations in Bogotá, Colombia. Atmospheric Chemistry and Physics, 20(12), 7459–7472.",
        "doi": "10.5194/acp-20-7459-2020"
      },
      {
        "text": "Mendez-Espinosa, J. F., Belalcazar, L. C., & Morales Betancourt, R. (2019). Regional air quality impact of northern South America biomass burning emissions. Atmospheric Environment, 203, 131–140."
      },
      {
        "text": "Saldarriaga Orozco, G. J. (2012). Sensibilidad de la contaminación fotoquímica en Bogotá a la Oscilación del Sur El Niño (ENSO). MSc thesis, Universidad Nacional de Colombia."
      }
    ]
  },
  "nino-rain": {
    "output": "1. Whole years, in % of normal\n   1983  coast  188   amazon  104   strong El Nino\n   1998  coast  207   amazon   98   strong El Nino\n   2016  coast   93   amazon   89   strong El Nino\n   2017  coast  158   amazon  111   coast warm, Pacific not\n   2025  coast  150   amazon  109   no El Nino\n2. Extra rain on the coast for each extra degree in the sea (1981-2010)\n   January to May     68 mm per month\n   July to November    9 mm per month\n3. September to November 2026, in % of normal\n   coast 293, amazon 85",
    "quiz": [
      {
        "q": "Why does one extra degree bring much more rain in March than in September?",
        "options": [
          "Because the sea is already warm in March, so storms form easily",
          "Because the satellites measure the rain only in the wet season",
          "Because El Niño always starts in March and ends in September"
        ],
        "answer": 0,
        "why": "In September the water off Ecuador is usually too cool for big storms, even with a degree more."
      },
      {
        "q": "The news says that a strong El Niño is active in the central Pacific. What do you check for Guayaquil?",
        "options": [
          "Nothing else, because a strong event always floods the coast",
          "The rain in the Amazon, because it arrives at the coast later",
          "The sea next to the coast, because 2016 was strong but not wet"
        ],
        "answer": 2,
        "why": "Niño 3.4 defines the event. Niño 1+2 is the water that feeds the storms of the coast."
      }
    ],
    "exercise": {
      "title": "Does a wet spring warn of a flood?",
      "task": "September to November 2026 was very wet on the coast. For every year since 1981, compare the rain of those three months with the rain of the next January to May, both in % of normal. Look from both sides: what followed the wettest springs, and what came before the wettest seasons?",
      "solution": "# Continues from the example above: rain and normal are already loaded\nwet = []\nfor y in range(1981, 2026):\n    spring = 100*rain.coast[f\"{y}-09\":f\"{y}-11\"].sum()/normal.coast.loc[9:11].sum()\n    season = 100*rain.coast[f\"{y+1}-01\":f\"{y+1}-05\"].sum()/normal.coast.loc[1:5].sum()\n    wet.append((y, spring, season))\nwet = pd.DataFrame(wet, columns=[\"year\", \"spring\", \"season\"]).set_index(\"year\")\nprint(\"Wettest September to November, and the season that followed\")\nfor y, r in wet.nlargest(5, \"spring\").iterrows(): print(f\"  {y}: {r.spring:3.0f}%  then {r.season:3.0f}%\")\nprint(\"Wettest seasons, and the September to November before\")\nfor y, r in wet.nlargest(5, \"season\").iterrows(): print(f\"  {y+1}: {r.season:3.0f}%  after {r.spring:3.0f}%\")",
      "output": "Wettest September to November, and the season that followed\n  1997: 290%  then 226%\n  2023: 190%  then 116%\n  1983: 154%  then 101%\n  1982: 146%  then 182%\n  2019: 144%  then  95%\nWettest seasons, and the September to November before\n  1998: 226%  after 290%\n  1983: 182%  after 146%\n  2023: 177%  after  97%\n  2017: 172%  after  90%\n  2025: 164%  after  92%",
      "note": "1997 and 1982 look like perfect warnings. But after the wet months of 2023, 1983 and 2019 the season was close to normal. And three of the five wettest seasons came after a normal or slightly dry September to November. Two famous cases are a memory, not a forecast. (In the southern half of Ecuador these months are spring.)"
    },
    "refs": [
      {
        "text": "Thielen, D. R., et al. (2023). Effect of extreme El Niño events on the precipitation of Ecuador. Natural Hazards and Earth System Sciences, 23, 1507–1527.",
        "doi": "10.5194/nhess-23-1507-2023"
      },
      {
        "text": "Funk, C., et al. (2015). The climate hazards infrared precipitation with stations: a new environmental record for monitoring extremes. Scientific Data, 2, 150066.",
        "doi": "10.1038/sdata.2015.66"
      },
      {
        "text": "Garreaud, R. D. (2018). A plausible atmospheric trigger for the 2017 coastal El Niño. International Journal of Climatology, 38, e1296–e1302.",
        "doi": "10.1002/joc.5426"
      },
      {
        "text": "Rain data: CHIRPS v2.0, Climate Hazards Center, UC Santa Barbara, averaged by region in Google Earth Engine."
      }
    ]
  }
};
