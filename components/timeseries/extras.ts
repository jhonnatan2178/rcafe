// Outputs, quizzes, exercises and references for the Time Series & Remote Sensing series.
// Every output was produced by running the code shown next to it.
import type { Extra } from "../series/SeriesTutorial";

export const EXTRAS: Record<string, Extra> = {
  "ts-sampling": {
    "output": "457 passes, 206 clear. Median gap 8 days, longest 152 days\nTrue mean NDVI            0.550\nMean of clear images      0.467   <- biased: greener months are cloudier\nMean of monthly means     0.552\nClear images per month    {1: 27, 2: 18, 3: 13, 4: 3, 5: 4, 6: 5, 7: 7, 8: 14, 9: 23, 10: 28, 11: 31, 12: 33}",
    "quiz": [
      {
        "q": "The wet season is the greenest and the cloudiest. What happens to the mean of the clear images?",
        "options": [
          "It is too low, since green months are missing",
          "It is too high, since clouds are bright objects",
          "It is right, if you have more than 100 images"
        ],
        "answer": 0,
        "why": "The clouds removed the greenest dates. More images chosen by the same clouds keep the bias."
      },
      {
        "q": "A second satellite starts in 2020, and your yearly mean drops that year. What do you check first?",
        "options": [
          "Whether the rainfall was lower during that year",
          "Whether the mix of months and sensors changed",
          "Whether the trend is significant at 5 percent"
        ],
        "answer": 1,
        "why": "A new satellite changes which dates you see. In the exercise, the mean drops from 0.51 to 0.46 with no real change."
      }
    ],
    "exercise": {
      "title": "Break the calendar",
      "task": "From 2020 on, a second satellite doubles the passes (every 4 days instead of 8), and it passes in the afternoon, when wet-season clouds are thicker. Compute the mean of the clear images for 2015–2019 and for 2020–2024. Does NDVI seem to change, although the truth never did? Then repeat with the mean of monthly means.",
      "solution": "import numpy as np, pandas as pd\nrng = np.random.default_rng(3)\ndays = pd.date_range(\"2015-01-01\", \"2024-12-31\", freq=\"D\")\nseason = np.cos(2*np.pi*(days.dayofyear - 150)/365.25)\nuse = np.where(days.year < 2020, np.arange(len(days)) % 8 == 0, np.arange(len(days)) % 4 == 0)\n# the new satellite passes in the afternoon, when wet-season clouds are thicker\np_cloud = np.where(days.year < 2020, 0.55 + 0.25*season, 0.55 + 0.42*season)\nok = use & (rng.random(len(days)) > p_cloud)\nobs = pd.Series(0.55 + 0.20*season + rng.normal(0, 0.03, len(days)), days)[ok]\nfor name, part in ((\"2015-2019\", obs[:\"2019\"]), (\"2020-2024\", obs[\"2020\":])):\n    print(f\"{name}: clear images {len(part):3d}, simple mean {part.mean():.3f}, mean of monthly means {part.groupby(part.index.month).mean().mean():.3f}\")",
      "output": "2015-2019: clear images  97, simple mean 0.511, mean of monthly means 0.553\n2020-2024: clear images 213, simple mean 0.458, mean of monthly means 0.540",
      "note": "The false drop comes only from the new mix of dates. Monthly means remove most of it: 0.553 and 0.540 are close, and both are near the true 0.55."
    },
    "refs": [
      {
        "text": "Zhu, Z., & Woodcock, C. E. (2014). Continuous change detection and classification of land cover using all available Landsat data. Remote Sensing of Environment, 144, 152–171.",
        "doi": "10.1016/j.rse.2014.01.011"
      }
    ]
  },
  "ts-decomposition": {
    "output": "1958 to 2001, 526 months\nStrength of trend 1.000, of season 0.984\nGrowth in the 1960s 0.85 ppm/year, in the 1990s 1.53 ppm/year\nSeasonal swing 1959-63 5.41 ppm, 1997-2001 6.18 ppm\nMonths with the largest remainder: ['1997-09', '1973-08', '1971-04']",
    "quiz": [
      {
        "q": "The remainder of your decomposition still has a yearly wave. What does that mean?",
        "options": [
          "The season in the model does not fit the data",
          "The trend is stronger than the yearly season",
          "The record is too long for this kind of model"
        ],
        "answer": 0,
        "why": "The remainder should look like noise. A pattern there belongs in another part of the model."
      },
      {
        "q": "Why not run STL directly on the raw dates of a satellite?",
        "options": [
          "It cannot work with values between zero and one",
          "It needs a computer with a graphics processor",
          "It needs regular steps with no missing values"
        ],
        "answer": 2,
        "why": "Make regular composites first, or use harmonics, which accept any dates."
      }
    ],
    "exercise": {
      "title": "Use the wrong period",
      "task": "Decompose the same series with period 11 instead of 12, and compare the size of the remainder. Then remove the trend by subtracting the value 12 months earlier. What is left, and what did you lose?",
      "solution": "import numpy as np, statsmodels.api as sm\nfrom statsmodels.tsa.seasonal import STL\nco2 = sm.datasets.co2.load_pandas().data[\"co2\"].resample(\"MS\").mean().interpolate()\nfor period in (12, 11):\n    print(f\"period {period}: remainder std {STL(co2, period=period).fit().resid.std():.2f} ppm\")\nd = co2.diff(12).dropna()\nprint(f\"difference over 12 months: mean {d.mean():.2f} ppm, std {d.std():.2f} ppm, {len(co2) - len(d)} months lost\")",
      "output": "period 12: remainder std 0.19 ppm\nperiod 11: remainder std 0.50 ppm\ndifference over 12 months: mean 1.29 ppm, std 0.67 ppm, 12 months lost",
      "note": "The wrong period more than doubles the remainder. Subtracting last year removes the season without a model, but it costs you the first year and turns the trend into a yearly growth."
    },
    "refs": [
      {
        "text": "Cleveland, R. B., Cleveland, W. S., McRae, J. E., & Terpenning, I. (1990). STL: A seasonal-trend decomposition procedure based on loess. Journal of Official Statistics, 6, 3–73."
      },
      {
        "text": "Keeling, C. D., & Whorf, T. P. (2004). Atmospheric CO2 concentrations derived from flask air samples at sites in the SIO network. CDIAC. Data used in the example, from the statsmodels package."
      }
    ]
  },
  "ts-memory": {
    "output": "Autocorrelation at 1, 3, 6, 12 months: [ 0.91  0.69  0.39 -0.04]\n732 months behave like 72 independent ones\n95% interval of a mean: naive +/-0.08 C, honest +/-0.25 C\nSecond half minus first: +0.53 C, t = 6.6 (naive)\nSecond half minus first: +0.53 C, t = 2.1 (honest)",
    "quiz": [
      {
        "q": "You switch from monthly to daily data for the same ten years. How much more do you know about the mean?",
        "options": [
          "Very little, if one day resembles the next one",
          "Thirty times more, as there are more values",
          "Nothing can be said without a normal distribution"
        ],
        "answer": 0,
        "why": "In the exercise, the error is 0.132 with daily data and 0.138 with one value per 30 days."
      },
      {
        "q": "Why remove the season before you compute the autocorrelation?",
        "options": [
          "Because the season makes the record shorter",
          "Because the season would look like memory",
          "Because autocorrelation must be below zero"
        ],
        "answer": 1,
        "why": "Otherwise you mostly measure that each January looks like the last one."
      }
    ],
    "exercise": {
      "title": "Does daily data help?",
      "task": "A buoy gives you 30 times more data than a monthly record. Simulate 10 years of daily values with autocorrelation 0.97 from one day to the next, then keep one value every 30 days. Compare the uncertainty of the mean in both cases by repeating the simulation 2,000 times.",
      "solution": "import numpy as np\nfrom scipy.signal import lfilter\nrng = np.random.default_rng(0)\nphi, n = 0.97, 3650\nx = lfilter([1], [1, -phi], rng.normal(0, np.sqrt(1 - phi**2), (2000, n + 500)), axis=1)[:, 500:]\nprint(f\"std of the mean, daily data   {x.mean(axis=1).std():.3f}\")\nprint(f\"std of the mean, every 30 d   {x[:, ::30].mean(axis=1).std():.3f}\")\nprint(f\"if days were independent      {1/np.sqrt(n):.3f}\")",
      "output": "std of the mean, daily data   0.132\nstd of the mean, every 30 d   0.138\nif days were independent      0.017",
      "note": "Thirty times more data, almost the same uncertainty. Daily values help with short events, not with the ten-year mean."
    },
    "refs": [
      {
        "text": "Weatherhead, E. C., et al. (1998). Factors affecting the detection of trends: Statistical considerations and applications to environmental data. Journal of Geophysical Research, 103(D14), 17149–17161.",
        "doi": "10.1029/98JD00995"
      },
      {
        "text": "NOAA ERSST v3b, Niño 1+2 region, 1950–2010. Data used in the example, from the statsmodels package (elnino)."
      }
    ]
  },
  "ts-trends": {
    "output": "memory   false trends: plain   corrected\n  0.0                  4%          4%\n  0.3                 14%         13%\n  0.6                 29%         18%\n\nYears needed to detect a change of 0.002 NDVI per year:\n  monthly noise 0.02, memory 0: 10 years\n  monthly noise 0.02, memory 0.4: 14 years\n  monthly noise 0.04, memory 0.4: 22 years",
    "quiz": [
      {
        "q": "You have 10 years of data and need 22 to detect the expected trend. The test finds nothing. What do you write?",
        "options": [
          "There is no trend in the study area",
          "The trend stopped during the study",
          "The record is too short to tell"
        ],
        "answer": 2,
        "why": "A test that could not have seen the trend is not evidence against it."
      },
      {
        "q": "What did the Hamed–Rao correction do in the simulation with strong memory?",
        "options": [
          "It lowered false trends from 29% to 18%",
          "It removed all of the false trends found",
          "It raised false trends, from 18% to 29%"
        ],
        "answer": 0,
        "why": "It helps, but with 40 values it stays far from the 5% that the test promises."
      }
    ],
    "exercise": {
      "title": "Trends in 1,000 pixels",
      "task": "Create 1,000 pixels of pure noise with 25 yearly values each, and test every one for a trend at p < 0.05. How many are \"significant\"? Then control the false discovery rate with the Benjamini–Hochberg method.",
      "solution": "import numpy as np\nfrom scipy import stats\nrng = np.random.default_rng(1)\nt = np.arange(25)\np = np.array([stats.kendalltau(t, rng.normal(size=25)).pvalue for _ in range(1000)])\nprint(\"pixels with p < 0.05:\", np.sum(p < .05))\nprint(\"after Benjamini-Hochberg:\", np.sum(stats.false_discovery_control(p) < .05))",
      "output": "pixels with p < 0.05: 42\nafter Benjamini-Hochberg: 0",
      "note": "About 50 false trends were expected, and none survives the correction. If your map loses most of its trends this way, the map was mostly chance."
    },
    "refs": [
      {
        "text": "Hamed, K. H., & Rao, A. R. (1998). A modified Mann-Kendall trend test for autocorrelated data. Journal of Hydrology, 204(1–4), 182–196.",
        "doi": "10.1016/S0022-1694(97)00125-X"
      },
      {
        "text": "Weatherhead, E. C., et al. (1998). Factors affecting the detection of trends: Statistical considerations and applications to environmental data. Journal of Geophysical Research, 103(D14), 17149–17161.",
        "doi": "10.1029/98JD00995"
      }
    ]
  },
  "ts-breaks": {
    "output": "Kendall trend test: p = 0.00004, slope -2.6 per year\nPettitt test: last year before the change 1898, p = 3.6e-07\nMean flow 1098 before, 850 after (-23%)\nBIC: line 1010, step 982\nTrend before the break: p = 0.69\nTrend after the break: p = 0.31",
    "quiz": [
      {
        "q": "A trend test on the Nile gives p = 0.00004. What does that prove?",
        "options": [
          "That the river lost some water every year",
          "That the values are not stable over time",
          "That the decline will continue after 1970"
        ],
        "answer": 1,
        "why": "The test cannot tell a slope from a step. Here the step fits better, with no clear trend on either side."
      },
      {
        "q": "Your forest record breaks in 2013. What do you rule out first?",
        "options": [
          "A fire season that started one year earlier",
          "A change of owner recorded in the archives",
          "A change of sensor, as Landsat 8 began then"
        ],
        "answer": 2,
        "why": "New sensors have slightly different bands and can create a step."
      }
    ],
    "exercise": {
      "title": "Catch the clearing",
      "task": "A forest pixel has NDVI 0.80 with noise 0.04. It is cleared at image 60 and drops to 0.45. Clouds that slipped through the mask give false lows of about 0.4 in 5% of the images. Raise an alarm when one image is more than 3 standard deviations low, then when three in a row are. Repeat 1,000 times: how many false alarms do you get before the clearing, and how long is the delay after it?",
      "solution": "import numpy as np\nrng = np.random.default_rng(0)\nfor need in (1, 2, 3):\n    false, delay = 0, []\n    for _ in range(1000):\n        x = np.where(np.arange(120) < 60, .80, .45) + rng.normal(0, .04, 120)\n        x[rng.random(120) < .05] = .40\n        low = x < .80 - 3*.04\n        run = np.convolve(low, np.ones(need), \"valid\") == need        # `need` lows in a row\n        first = np.argmax(run) + need - 1                             # image on which the alarm rings\n        if first < 60: false += 1\n        else: delay.append(first - 60)\n    print(f\"{need} in a row: false alarm in {false/10:4.1f}% of pixels, median delay {np.median(delay) if delay else float('nan'):.0f} images\")",
      "output": "1 in a row: false alarm in 95.0% of pixels, median delay 0 images\n2 in a row: false alarm in 15.4% of pixels, median delay 1 images\n3 in a row: false alarm in  0.6% of pixels, median delay 2 images",
      "note": "One image is a useless rule when 5% of the images are bad. Three in a row cost two images of delay. With a 16-day satellite and clouds, that can be months."
    },
    "refs": [
      {
        "text": "Cobb, G. W. (1978). The problem of the Nile: Conditional solution to a changepoint problem. Biometrika, 65(2), 243–251. Source of the data.",
        "doi": "10.1093/biomet/65.2.243"
      },
      {
        "text": "Pettitt, A. N. (1979). A non-parametric approach to the change-point problem. Applied Statistics, 28(2), 126–135.",
        "doi": "10.2307/2346729"
      },
      {
        "text": "Verbesselt, J., Hyndman, R., Newnham, G., & Culvenor, D. (2010). Detecting trend and seasonal changes in satellite image time series. Remote Sensing of Environment, 114(1), 106–115.",
        "doi": "10.1016/j.rse.2009.08.014"
      },
      {
        "text": "Kennedy, R. E., Yang, Z., & Cohen, W. B. (2010). Detecting trends in forest disturbance and recovery using yearly Landsat time series: 1. LandTrendr. Remote Sensing of Environment, 114(12), 2897–2910.",
        "doi": "10.1016/j.rse.2010.07.008"
      },
      {
        "text": "Zhu, Z., & Woodcock, C. E. (2014). Continuous change detection and classification of land cover using all available Landsat data. Remote Sensing of Environment, 144, 152–171.",
        "doi": "10.1016/j.rse.2014.01.011"
      }
    ]
  },
  "ts-harmonics": {
    "output": "1 harmonics: error 0.074, BIC -482\n2 harmonics: error 0.030, BIC -649\n3 harmonics: error 0.029, BIC -646\n4 harmonics: error 0.028, BIC -639\n\nFirst of three unusual images in a row: 2021.23. The field was cleared at 2021.20\nSingle unusual images before that: 0 of 27",
    "quiz": [
      {
        "q": "Six harmonics fit your 20 images better than two. Should you use six?",
        "options": [
          "No, they can invent waves inside the gaps",
          "Yes, a smaller error is always preferable",
          "Yes, if the images come from one satellite"
        ],
        "answer": 0,
        "why": "Judge a model on images that it has not seen, or with a score such as BIC."
      },
      {
        "q": "Why wait for three unusual images in a row?",
        "options": [
          "Because the model needs three values to fit",
          "Because one bad image is often a missed cloud",
          "Because three images cover one full season"
        ],
        "answer": 1,
        "why": "In the exercise of tutorial 05, this rule cut false alarms from 95% of pixels to 0.6%."
      }
    ],
    "exercise": {
      "title": "Smooth instead of model",
      "task": "A Whittaker smoother has no fixed shape: it balances fit against smoothness. Write it in five lines for 10-day steps with gaps (weight 0 where there is no image). Try λ = 0.01, 1, 100 and 10,000 and compare each result with the truth.",
      "solution": "import numpy as np\nrng = np.random.default_rng(4)\nn = 108; t = np.arange(n)/36                                            # three years, 10-day steps\ntrue = .50 + .12*np.cos(2*np.pi*(t - .35)) + .10*np.cos(4*np.pi*(t - .30))\nw = (rng.random(n) > .5).astype(float)                                   # half of the dates are cloudy\ny = true + rng.normal(0, .05, n)\nD = np.diff(np.eye(n), 2, axis=0)\nfor lam in (0.01, 1, 100, 10_000):\n    z = np.linalg.solve(np.diag(w) + lam*D.T @ D, w*y)\n    print(f\"lambda {lam:8g}: error against the truth {np.sqrt(np.mean((z - true)**2)):.3f}\")",
      "output": "lambda     0.01: error against the truth 0.053\nlambda        1: error against the truth 0.037\nlambda      100: error against the truth 0.063\nlambda    10000: error against the truth 0.105",
      "note": "The two extremes fail for opposite reasons. The best λ depends on the noise and the time step, so do not copy it from a paper."
    },
    "refs": [
      {
        "text": "Zhu, Z., & Woodcock, C. E. (2014). Continuous change detection and classification of land cover using all available Landsat data. Remote Sensing of Environment, 144, 152–171.",
        "doi": "10.1016/j.rse.2014.01.011"
      },
      {
        "text": "Eilers, P. H. C. (2003). A perfect smoother. Analytical Chemistry, 75(14), 3631–3636.",
        "doi": "10.1021/ac034173t"
      }
    ]
  },
  "ts-links": {
    "output": "memory   share of unrelated pairs called 'significant'\n  0.0   6%\n  0.5   13%\n  0.9   53%\n  1.0   85%\n\nlag   raw   prewhitened   (limit 0.13)\n -2  -0.02   -0.15\n -1   0.11   -0.00\n  0   0.27    0.01\n  1   0.45    0.02\n  2   0.69    0.46\n  3   0.73    0.33\n  4   0.67    0.23\n  5   0.56    0.17\n  6   0.43    0.05",
    "quiz": [
      {
        "q": "Temperature and NDVI have a correlation of 0.77 over 20 years of months. What is your first step?",
        "options": [
          "Report it, because the sample is large",
          "Look for the lag with the highest value",
          "Remove the yearly season from both series"
        ],
        "answer": 2,
        "why": "In the exercise, two unrelated series give 0.77, and 0.05 once the season is gone."
      },
      {
        "q": "Why did the raw correlation peak at three months when the true delay was two?",
        "options": [
          "Memory in both series moved the peak",
          "The sample had too few dry months",
          "The noise in the rain was too large"
        ],
        "answer": 0,
        "why": "Memory spreads the link over later lags. Prewhitening brought the peak back to two."
      }
    ],
    "exercise": {
      "title": "The shared season",
      "task": "Create two unrelated monthly series, each with its own noise but both with a yearly cycle, such as temperature and NDVI. Compute their correlation before and after removing the mean of each calendar month.",
      "solution": "import numpy as np\nrng = np.random.default_rng(0)\nm = np.arange(240); season = np.cos(2*np.pi*m/12)\ntemperature, ndvi = 5*season + rng.normal(0, 2, 240), .2*season + rng.normal(0, .08, 240)\nclean = lambda x: x - np.array([x[m % 12 == k].mean() for k in range(12)])[m % 12]\nprint(f\"raw correlation {np.corrcoef(temperature, ndvi)[0, 1]:.2f}, after removing the season {np.corrcoef(clean(temperature), clean(ndvi))[0, 1]:.2f}\")",
      "output": "raw correlation 0.77, after removing the season 0.05",
      "note": "The season alone made the correlation. Any two variables with a yearly cycle can do this."
    },
    "refs": [
      {
        "text": "Granger, C. W. J., & Newbold, P. (1974). Spurious regressions in econometrics. Journal of Econometrics, 2(2), 111–120.",
        "doi": "10.1016/0304-4076(74)90034-7"
      },
      {
        "text": "Dean, R. T., & Dunsmuir, W. T. M. (2016). Dangers and uses of cross-correlation in analyzing time series in perception, performance, movement, and neuroscience. Behavior Research Methods, 48.",
        "doi": "10.3758/s13428-015-0611-2"
      }
    ]
  },
  "ts-forecast": {
    "output": "Error in C, forecasts issued every month from 1980\nmonths ahead   climatology   persistence   damped   skill of damped\n       1            1.21          0.45       0.45          86%\n       3            1.21          0.90       0.84          52%\n       6            1.21          1.23       1.08          21%\n      12            1.22          1.65       1.26          -6%",
    "quiz": [
      {
        "q": "Your model has a skill of −6% at twelve months. What does that mean?",
        "options": [
          "It explains six percent of the variation",
          "It is worse than using the usual monthly value",
          "It is wrong in six out of a hundred months"
        ],
        "answer": 1,
        "why": "Below zero, the calendar alone does better."
      },
      {
        "q": "What makes shuffled cross-validation misleading for a time series?",
        "options": [
          "It uses too few of the values for training",
          "It cannot be used with a random forest",
          "It trains on dates close to the tested ones"
        ],
        "answer": 2,
        "why": "Neighbouring dates are nearly copies, so the model has already seen the answer."
      }
    ],
    "exercise": {
      "title": "Leak the future on purpose",
      "task": "Take 12-month averages of the anomaly, so that neighbours share 11 months, and forecast them one year ahead with a random forest. Score it once with shuffled 5-fold validation and once on the last 15 years only. Which score would you put in a paper?",
      "solution": "import numpy as np, statsmodels.api as sm\nfrom sklearn.ensemble import RandomForestRegressor\nfrom sklearn.model_selection import KFold, cross_val_predict\nfrom sklearn.metrics import r2_score\nsst = sm.datasets.elnino.load_pandas().data.set_index(\"YEAR\")\na = (sst - sst.mean()).stack().values\ns = np.convolve(a, np.ones(12)/12, \"valid\")                         # 12-month averages: neighbours share 11 months\nh = 12                                                              # forecast one year ahead\nX = np.column_stack([s[2:-h], s[1:-h-1], s[:-h-2]]); y = s[2+h:]\nrf = RandomForestRegressor(200, min_samples_leaf=3, random_state=0)\nprint(f\"shuffled 5-fold      R2 = {r2_score(y, cross_val_predict(rf, X, y, cv=KFold(5, shuffle=True, random_state=0))):5.2f}\")\ncut = len(y) - 180\nrf.fit(X[:cut-h], y[:cut-h])                                        # leave a gap so that no target overlaps\nprint(f\"last 15 years        R2 = {r2_score(y[cut:], rf.predict(X[cut:])):5.2f}\")",
      "output": "shuffled 5-fold      R2 =  0.11\nlast 15 years        R2 = -0.16",
      "note": "Publish the second one. A negative R² means that the mean of the test years would have been a better forecast."
    },
    "refs": [
      {
        "text": "Bergmeir, C., & Benítez, J. M. (2012). On the use of cross-validation for time series predictor evaluation. Information Sciences, 191, 192–213.",
        "doi": "10.1016/j.ins.2011.12.028"
      },
      {
        "text": "NOAA ERSST v3b, Niño 1+2 region, 1950–2010. Data used in the example, from the statsmodels package (elnino)."
      }
    ]
  },
  "ts-capstone": {
    "output": "",
    "quiz": [
      {
        "q": "The script reports a change in March. The previous clear image is from November. When did the change happen?",
        "options": [
          "In March, when the alarm was confirmed",
          "At any time between November and March",
          "In November, when the last image was made"
        ],
        "answer": 1,
        "why": "You cannot date a change better than the gap around it."
      },
      {
        "q": "The script prints \"none\". What can you conclude?",
        "options": [
          "No sudden change of more than three errors was confirmed",
          "Nothing at all has changed at this place since 2014",
          "The place has more vegetation than in the training years"
        ],
        "answer": 0,
        "why": "Slow changes, and changes smaller than three errors, need another test."
      }
    ],
    "exercise": {
      "title": "Audit a published trend",
      "task": "Choose a paper or report that claims a trend from satellite data. Answer yes or no to each question below. Every \"no\" is something to ask the authors, or to fix in your own work. The answers shown are an example.",
      "solution": "checks = {\n    \"Are all sensors harmonized, or is there a check at each sensor change?\": False,\n    \"Is the number of clear images per year reported?\": False,\n    \"Was the season removed before testing?\": True,\n    \"Does the test account for autocorrelation?\": False,\n    \"Was a step tested as an alternative to a line?\": False,\n    \"With many pixels, was the false discovery rate controlled?\": True,\n    \"Is the size of the change given, with an interval?\": True,\n}\nprint(f\"{sum(checks.values())} of {len(checks)} checks passed. To ask:\")\nfor q, ok in checks.items():\n    if not ok: print(\" -\", q)",
      "output": "3 of 7 checks passed. To ask:\n - Are all sensors harmonized, or is there a check at each sensor change?\n - Is the number of clear images per year reported?\n - Does the test account for autocorrelation?\n - Was a step tested as an alternative to a line?",
      "note": "The example passes 3 of 7. A failed check does not make a paper wrong. It tells you what the conclusion depends on."
    },
    "refs": [
      {
        "text": "Zhu, Z., & Woodcock, C. E. (2014). Continuous change detection and classification of land cover using all available Landsat data. Remote Sensing of Environment, 144, 152–171.",
        "doi": "10.1016/j.rse.2014.01.011"
      },
      {
        "text": "Weatherhead, E. C., et al. (1998). Factors affecting the detection of trends: Statistical considerations and applications to environmental data. Journal of Geophysical Research, 103(D14), 17149–17161.",
        "doi": "10.1029/98JD00995"
      }
    ]
  }
};
