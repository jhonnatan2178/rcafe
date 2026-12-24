// Texts and worked code of the Time Series & Remote Sensing series.
import { Language, TutorialSection } from "../../types";

export const TIME_SERIES: TutorialSection[] = [
  {
    id: "ts-sampling",
    title: "01 - Irregular Images: Gaps, Clouds and Biased Means",
    description: "Clouds decide which dates you see. Why the mean of the clear images can be wrong, and a simple correction.",
    language: Language.PYTHON,
    category: "Time Series & Remote Sensing",
    level: "Beginner",
    createdAt: "2026-12-24",
    image: "/images/tutorials/ts-sampling.svg",
    content: `<p>A rain gauge writes a number every day. A satellite does not. It passes on fixed dates, and an optical sensor sees the ground only when the sky is clear. So a satellite time series always has gaps, and the gaps are not random.</p>
<h2>What sets the dates</h2>
<ul><li><strong>Revisit time.</strong> One Landsat satellite returns every 16 days, and Landsat 8 and 9 together every 8 days. Two Sentinel-2 satellites give about 5 days at the equator.</li>
<li><strong>Clouds.</strong> In the humid tropics, months can pass without one clear image.</li>
<li><strong>Sensor changes.</strong> A new satellite brings more images, slightly different bands and sometimes another hour of the day.</li></ul>
<h2>Why gaps create bias</h2>
<p>Suppose that the vegetation is greenest in the wet season, which is also the cloudiest. Most clear images then come from the dry season, and their mean is too low. More images do not repair this, because every new one is chosen by the same clouds.</p>
<!--figure-->
<h2>What to do</h2>
<ol><li>Count the clear images per month and per year, and publish that table.</li>
<li>Average within each calendar month first, and then across the twelve months.</li>
<li>Where a month has only a few images, say so. In the example below, April has 3 images in ten years.</li>
<li>Radar sees through clouds. Sentinel-1 is often the better choice for the wet season, although it measures structure and water, not greenness.</li></ol>
<p>The monthly correction works when clouds are linked to the season. It cannot help if clouds also follow what you measure within a month, for example if you only see a lagoon on its calm days.</p>
<p>The pixel in this example is simulated, because we can only measure a bias when we know the truth.</p>`,
    codeSnippet: `import numpy as np, pandas as pd
rng = np.random.default_rng(3)

# Ten years of a simulated pixel: NDVI peaks in the wet season (simulated, so that we know the truth)
days = pd.date_range("2015-01-01", "2024-12-31", freq="D")
season = np.cos(2*np.pi*(days.dayofyear - 150)/365.25)
truth = pd.Series(0.55 + 0.20*season, index=days)

# The satellite passes every 8 days, and clouds are more frequent in the wet season
passes = days[::8]
p_cloud = 0.55 + 0.35*season[::8]
clear = rng.random(len(passes)) > p_cloud
obs = truth[passes[clear]] + rng.normal(0, 0.03, clear.sum())

gaps = obs.index.to_series().diff().dt.days
print(f"{len(passes)} passes, {len(obs)} clear. Median gap {gaps.median():.0f} days, longest {gaps.max():.0f} days")
print(f"True mean NDVI            {truth.mean():.3f}")
print(f"Mean of clear images      {obs.mean():.3f}   <- biased: greener months are cloudier")

# Fix: average within each month of the year first, then across the twelve months
by_month = obs.groupby(obs.index.month).agg(["mean", "size"])
print(f"Mean of monthly means     {by_month['mean'].mean():.3f}")
print("Clear images per month   ", by_month["size"].to_dict())`,
  },
  {
    id: "ts-decomposition",
    title: "02 - Trend, Season and Remainder",
    description: "Split a record into its parts with STL, using the real CO₂ series from Mauna Loa.",
    language: Language.PYTHON,
    category: "Time Series & Remote Sensing",
    level: "Beginner",
    createdAt: "2026-12-24",
    image: "/images/tutorials/ts-decomposition.svg",
    content: `<p>Most environmental records mix three things: a slow change, a yearly cycle and everything else. Decomposition separates them, so that you can study one without the others getting in the way.</p>
<p style="text-align:center"><strong>record = trend + season + remainder</strong></p>
<h2>How STL does it</h2>
<p>STL (Cleveland and others, 1990) fits small local curves again and again. It estimates the season from all the Januaries, all the Februaries and so on, removes it, estimates the trend, and repeats. The season may change slowly over the years. The robust option gives less weight to outliers, such as a cloud that the mask missed.</p>
<!--figure-->
<h2>Reading the parts</h2>
<ul><li><strong>Trend:</strong> in the example, CO₂ grew by 0.85 ppm per year in the 1960s and by 1.53 in the 1990s. The growth itself speeds up, and a single straight line would hide that.</li>
<li><strong>Season:</strong> the yearly swing grew from 5.4 to 6.2 ppm. An additive model with a fixed season would push this change into the remainder.</li>
<li><strong>Remainder:</strong> what the model does not explain. It should look like noise. The largest values are a list of dates to investigate, not a list of events.</li></ul>
<h2>With satellite data</h2>
<p>STL needs regular steps without gaps. Make monthly composites first, and mark the months that you had to fill. If a third of the months are filled, use the harmonic models of <a href="/tutorial/ts-harmonics">tutorial 06</a>, which accept any dates.</p>`,
    codeSnippet: `import numpy as np
import statsmodels.api as sm
from statsmodels.tsa.seasonal import STL

# REAL DATA: CO2 at Mauna Loa, 1958-2001, included in statsmodels
co2 = sm.datasets.co2.load_pandas().data["co2"].resample("MS").mean().interpolate()

fit = STL(co2, period=12, robust=True).fit()
strength = lambda part: max(0, 1 - np.var(fit.resid)/np.var(part + fit.resid))
print(f"{co2.index[0]:%Y} to {co2.index[-1]:%Y}, {len(co2)} months")
print(f"Strength of trend {strength(fit.trend):.3f}, of season {strength(fit.seasonal):.3f}")

rate = fit.trend.diff(12)
print(f"Growth in the 1960s {rate['1960':'1969'].mean():.2f} ppm/year, in the 1990s {rate['1990':'1999'].mean():.2f} ppm/year")

swing = fit.seasonal.groupby(fit.seasonal.index.year).agg(np.ptp)
print(f"Seasonal swing 1959-63 {swing.loc[1959:1963].mean():.2f} ppm, 1997-2001 {swing.loc[1997:2001].mean():.2f} ppm")
print("Months with the largest remainder:", [f"{d:%Y-%m}" for d in fit.resid.abs().nlargest(3).index])`,
  },
  {
    id: "ts-memory",
    title: "03 - Memory: Why 732 Months Can Be Worth 72",
    description: "Autocorrelation, effective sample size and honest intervals, with real sea temperatures off Peru.",
    language: Language.PYTHON,
    category: "Time Series & Remote Sensing",
    level: "Intermediate",
    createdAt: "2026-12-24",
    image: "/images/tutorials/ts-memory.svg",
    content: `<p>If the sea is warm this month, it will probably be warm next month. Environmental data have memory, which statisticians call autocorrelation. Most textbook formulas assume that they have none.</p>
<h2>Measuring it</h2>
<p>Compare the series with a copy of itself, shifted by one month, by two, and so on. The correlation at each shift is the autocorrelation function. Always remove the season first, otherwise you only measure that every January looks like the last one.</p>
<!--figure-->
<h2>What it costs you</h2>
<p>The error of a mean shrinks with the square root of the number of <em>independent</em> values. With memory, each new value partly repeats the last one. The effective sample size counts what is left:</p>
<p style="text-align:center"><strong>n<sub>eff</sub> = n / (1 + 2 Σ (1 − k/n) r<sub>k</sub>)</strong></p>
<p>For the sea temperature off Peru, 732 months behave like 72 independent ones. The interval of a mean becomes three times wider, from ±0.08 to ±0.25 °C.</p>
<h2>A conclusion that changes</h2>
<p>The second half of the record is 0.53 °C warmer than the first. The naive test gives t = 6.6, which looks beyond doubt. The honest one gives t = 2.1, which is only just past the usual limit. The difference is the same. The confidence is not.</p>
<p>Two cautions. This dataset is a reconstruction (ERSST v3b), and part of a change over 60 years can come from changes in how ships and buoys measured. And n<sub>eff</sub> is itself an estimate, so treat 72 as "roughly 70" and not as an exact count.</p>`,
    codeSnippet: `import numpy as np
import statsmodels.api as sm
from statsmodels.tsa.stattools import acf

# REAL DATA: sea surface temperature off Peru (Nino 1+2), 1950-2010, included in statsmodels
sst = sm.datasets.elnino.load_pandas().data.set_index("YEAR")
anomaly = (sst - sst.mean()).stack().values            # remove the mean of each calendar month
n = len(anomaly)

r = acf(anomaly, nlags=24, fft=True)
print("Autocorrelation at 1, 3, 6, 12 months:", r[[1, 3, 6, 12]].round(2))

# Effective sample size: how many INDEPENDENT months is this record worth?
cut = np.argmax(r < 0.05)                              # sum until the memory fades
n_eff = n / (1 + 2*np.sum((1 - np.arange(1, cut)/n)*r[1:cut]))
se = anomaly.std()
print(f"{n} months behave like {n_eff:.0f} independent ones")
print(f"95% interval of a mean: naive +/-{1.96*se/np.sqrt(n):.2f} C, honest +/-{1.96*se/np.sqrt(n_eff):.2f} C")

# What does the interval say about the first and second half of the record?
a, b = anomaly[:n//2], anomaly[n//2:]
diff = b.mean() - a.mean()
for name, m in (("naive", n/2), ("honest", n_eff/2)):
    print(f"Second half minus first: {diff:+.2f} C, t = {diff/(se*np.sqrt(2/m)):.1f} ({name})")`,
  },
  {
    id: "ts-trends",
    title: "04 - Trends You Can Defend",
    description: "Sen's slope, Mann–Kendall, false trends caused by memory, and how many years you really need.",
    language: Language.PYTHON,
    category: "Time Series & Remote Sensing",
    level: "Intermediate",
    createdAt: "2026-12-24",
    image: "/images/tutorials/ts-trends.svg",
    content: `<p>"NDVI has declined since 2015" is easy to write and hard to defend. Three questions decide whether it holds: how large is the change, could chance produce it, and was the record long enough to show it?</p>
<h2>The usual tools</h2>
<ul><li><strong>Sen's slope</strong> is the median of the slopes between all pairs of points. A few bad images hardly move it.</li>
<li><strong>Mann–Kendall</strong> counts how often a later value is higher than an earlier one. It needs no normal distribution, but it does assume independent values.</li></ul>
<h2>Memory creates false trends</h2>
<p>In the simulation below there is no trend at all. At p &lt; 0.05, the test should be wrong 5% of the time. With a memory of 0.6 from year to year, it is wrong 29% of the time.</p>
<p>The Hamed and Rao correction widens the variance to account for memory. It brings 29% down to 18%, which is better and still not 5%, because 40 values are too few to estimate the memory well. A correction does not replace a longer record. Report it, and stay careful with p-values close to the limit.</p>
<!--figure-->
<h2>Is the record long enough?</h2>
<p>Weatherhead and others (1998) worked out how many years of monthly data give a 90% chance of detecting a trend. Small trends, noisy data and strong memory all raise the number. If you need 22 years and have 10, "no significant trend" means that you could not have seen it, not that nothing happened.</p>
<h2>Maps of trends</h2>
<p>A map tests thousands of pixels, and about 5% of them will look significant by chance. Control the false discovery rate, as in the exercise. Neighbouring pixels are also alike, so a patch of significant pixels is weaker evidence than its size suggests.</p>`,
    codeSnippet: `import numpy as np
from scipy import stats
rng = np.random.default_rng(0)

def mann_kendall(x, correct=False):
    """p-value of the Mann-Kendall trend test. correct=True widens the variance for memory (Hamed and Rao, 1998)."""
    n = len(x); s = np.sign(x[None, :] - x[:, None])[np.triu_indices(n, 1)].sum()
    var = n*(n - 1)*(2*n + 5)/18
    if correct:
        detrended = x - stats.theilslopes(x)[0]*np.arange(n)
        r = stats.rankdata(detrended); r = r - r.mean()
        rho = np.array([np.sum(r[k:]*r[:-k])/np.sum(r**2) for k in range(1, n//4)])
        rho[np.abs(rho) < 1.96/np.sqrt(n)] = 0                      # keep only clear autocorrelation
        k = np.arange(1, n//4)
        var *= max(1, 1 + 2/(n*(n-1)*(n-2))*np.sum((n-k)*(n-k-1)*(n-k-2)*rho))
    z = (s - np.sign(s))/np.sqrt(var)
    return 2*stats.norm.sf(abs(z))

# 40 yearly values with NO trend. How often does the test "find" one?
print("memory   false trends: plain   corrected")
for phi in (0.0, 0.3, 0.6):
    hits = np.zeros(2)
    for _ in range(1000):
        e = rng.normal(size=60); x = np.zeros(60)
        for i in range(1, 60): x[i] = phi*x[i-1] + e[i]
        hits += [mann_kendall(x[20:]) < .05, mann_kendall(x[20:], True) < .05]
    print(f"{phi:5.1f} {hits[0]/10:18.0f}% {hits[1]/10:10.0f}%")

# How long must you watch? Weatherhead et al. (1998): MONTHLY data, 90% chance of detection
years = lambda trend, sigma, phi: (3.3*sigma/abs(trend)*np.sqrt((1 + phi)/(1 - phi)))**(2/3)
print("\\nYears needed to detect a change of 0.002 NDVI per year:")
for sigma, phi in ((.02, 0), (.02, .4), (.04, .4)):
    print(f"  monthly noise {sigma}, memory {phi}: {years(.002, sigma, phi):.0f} years")`,
  },
  {
    id: "ts-breaks",
    title: "05 - Breaks: One Step Can Look Like a Trend",
    description: "Find the year the Nile changed, and see how BFAST, LandTrendr and CCDC look for breaks in satellite data.",
    language: Language.PYTHON,
    category: "Time Series & Remote Sensing",
    level: "Intermediate",
    createdAt: "2026-12-24",
    image: "/images/tutorials/ts-breaks.svg",
    content: `<p>A forest is not cleared by 2% per year. It is cleared in a week. A dam, a fire or a new sensor also changes a record in one step, and a trend test will happily report that step as a slow decline.</p>
<h2>The Nile</h2>
<p>The flow at Aswan from 1871 to 1970 is a classic dataset. The trend test gives a decline with p = 0.00004. But split the record after 1898 and the story changes: a mean of 1,098 before, 850 after, and no clear trend within either part.</p>
<!--figure-->
<h2>Line or step?</h2>
<p>The Pettitt test looks for the moment that best splits a record in two. It will also react to a steady trend, so follow it with a comparison: fit both a line and a step, and see which has the lower BIC, a score that rewards fit and penalizes extra parameters. For the Nile, the step wins clearly (982 against 1,010).</p>
<p>The statistics give the date and not the cause. Less rainfall and the first dam at Aswan, built around the turn of the century, have both been discussed. That question needs other evidence.</p>
<h2>In satellite records</h2>
<ul><li><strong>LandTrendr</strong> (Kennedy and others, 2010) takes one value per year and fits connected straight segments. It suits forest loss and recovery.</li>
<li><strong>BFAST</strong> (Verbesselt and others, 2010) separates trend and season, and looks for breaks in both. It needs regular steps.</li>
<li><strong>CCDC</strong> (Zhu and Woodcock, 2014) fits harmonics to every clear image and flags a change when several new images in a row do not fit.</li></ul>
<p>Before you explain a break, check the dates when the sensors changed. A break in 2013 may be Landsat 8 and not your forest.</p>`,
    codeSnippet: `import numpy as np
import statsmodels.api as sm
from scipy import stats

# REAL DATA: flow of the Nile at Aswan, 1871-1970, included in statsmodels
nile = sm.datasets.nile.load_pandas().data
year, q = nile["year"].values.astype(int), nile["volume"].values      # 10^8 m3
n = len(q)

# 1. A trend test says: significant decline
slope = stats.theilslopes(q, year)[0]
print(f"Kendall trend test: p = {stats.kendalltau(year, q).pvalue:.5f}, slope {slope:.1f} per year")

# 2. Pettitt test: is there one moment that splits the record?
sign = np.sign(q[None, :] - q[:, None])
U = np.array([sign[:k, k:].sum() for k in range(1, n)])
k = np.argmax(np.abs(U)) + 1
p = 2*np.exp(-6*U[k-1]**2/(n**3 + n**2))
print(f"Pettitt test: last year before the change {year[k-1]}, p = {p:.1e}")
print(f"Mean flow {q[:k].mean():.0f} before, {q[k:].mean():.0f} after ({100*(q[k:].mean()/q[:k].mean() - 1):+.0f}%)")

# 3. Which story fits better: a line or a step? Lower BIC wins
def bic(residual, parameters): return n*np.log(np.mean(residual**2)) + parameters*np.log(n)
line = q - np.polyval(np.polyfit(year, q, 1), year)
step = q - np.where(np.arange(n) < k, q[:k].mean(), q[k:].mean())
print(f"BIC: line {bic(line, 2):.0f}, step {bic(step, 3):.0f}")

# 4. Within each half, is there any trend left?
for name, part in (("before", slice(0, k)), ("after", slice(k, n))):
    print(f"Trend {name} the break: p = {stats.kendalltau(year[part], q[part]).pvalue:.2f}")`,
  },
  {
    id: "ts-harmonics",
    title: "06 - Seasons with Gaps: Harmonics and Smoothing",
    description: "Fit a season to irregular images, then use it to raise an alarm when a field stops behaving normally.",
    language: Language.PYTHON,
    category: "Time Series & Remote Sensing",
    level: "Intermediate",
    createdAt: "2026-12-24",
    image: "/images/tutorials/ts-harmonics.svg",
    content: `<p>Real images come on irregular dates. Instead of filling the gaps, fit a curve that needs no regular steps. A sum of sines and cosines with a yearly period does this with ordinary least squares.</p>
<h2>How many harmonics?</h2>
<p>One harmonic draws one green season a year. Two can draw the two rainy seasons of the Colombian Andes, or two harvests. More harmonics always fit the training images better, and in the gaps they invent waves. BIC finds the balance: in the example, two harmonics win, although four have a slightly smaller error.</p>
<!--figure-->
<h2>From a curve to an alarm</h2>
<ol><li>Fit the model on years that you know were stable.</li>
<li>Predict each new image, and divide the difference by the usual error.</li>
<li>Call it a change only when three images in a row are more than three errors away.</li></ol>
<p>This is the idea behind CCDC. In the simulated field, cleared at 2021.20, the first of the three unusual images is at 2021.23. You would know it only when the third arrives. That wait is the price of fewer false alarms.</p>
<h2>When the shape is unknown</h2>
<p>A Whittaker smoother assumes no shape. One number, λ, sets how stiff the curve is. Too small and it follows the noise, too large and it flattens the season. In the exercise, λ = 1 is the best of the four, but only for that noise and that time step. Choose yours by hiding some images and predicting them.</p>`,
    codeSnippet: `import numpy as np
rng = np.random.default_rng(4)

# Simulated Landsat-like NDVI, 2016-2021: two green seasons a year, irregular dates, field cleared in March 2021
t = np.sort(rng.uniform(2016, 2022, 150))
def truth(t): return .50 + .12*np.cos(2*np.pi*(t - .35)) + .10*np.cos(4*np.pi*(t - .30))
y = truth(t) + rng.normal(0, .03, len(t))
y[t > 2021.2] = .22 + rng.normal(0, .03, np.sum(t > 2021.2))

def design(t, k):
    """Constant, trend, and k yearly harmonics. Works on any dates: no gap filling needed."""
    return np.column_stack([np.ones_like(t), t - 2018] + [f(2*np.pi*j*t) for j in range(1, k + 1) for f in (np.cos, np.sin)])

train = t < 2020                                       # learn only from years that we know were stable
def fit(k): return np.linalg.lstsq(design(t[train], k), y[train], rcond=None)[0]
n = train.sum()
for k in (1, 2, 3, 4):
    rss = np.sum((y[train] - design(t[train], k) @ fit(k))**2)
    print(f"{k} harmonics: error {np.sqrt(rss/n):.3f}, BIC {n*np.log(rss/n) + (2 + 2*k)*np.log(n):.0f}")

k = 2; c = fit(k)
rmse = np.sqrt(np.sum((y[train] - design(t[train], k) @ c)**2)/(n - 2 - 2*k))
new = t >= 2020
z = (y[new] - design(t[new], k) @ c)/rmse              # how unusual is each new image?
low = np.abs(z) > 3
three = np.flatnonzero(low[:-2] & low[1:-1] & low[2:])
print(f"\\nFirst of three unusual images in a row: {t[new][three[0]]:.2f}. The field was cleared at 2021.20")
print(f"Single unusual images before that: {low[t[new] < 2021.2].sum()} of {np.sum(t[new] < 2021.2)}")`,
  },
  {
    id: "ts-links",
    title: "07 - Rain and NDVI: Lags and False Links",
    description: "Why unrelated series correlate, and how to find the real delay between rain and vegetation.",
    language: Language.PYTHON,
    category: "Time Series & Remote Sensing",
    level: "Advanced",
    createdAt: "2026-12-24",
    image: "/images/tutorials/ts-links.svg",
    content: `<p>Does rain drive the vegetation, and how long does it take? The natural first step is a correlation. With time series, it is also the easiest way to fool yourself.</p>
<h2>Unrelated series that correlate</h2>
<p>Granger and Newbold showed in 1974 that two independent random walks usually look related. The simulation repeats this with pairs of 240 months. Without memory, 6% of the pairs pass the usual test, close to the 5% expected. With a memory of 0.9 it is 53%, and for random walks 85%.</p>
<!--figure-->
<h2>Three false friends</h2>
<ul><li><strong>A shared season.</strong> Everything with a yearly cycle correlates with everything else that has one. Remove the season first. In the exercise, 0.77 drops to 0.05.</li>
<li><strong>A shared trend.</strong> Two rising series correlate. Remove the trend, or compare changes.</li>
<li><strong>Memory.</strong> It spreads a link across many lags and moves the peak.</li></ul>
<h2>Finding the real delay</h2>
<p>In the example, we built vegetation that answers rain after two months. The raw correlation peaks at three months, which is wrong. Prewhitening removes the memory of the rain and passes the vegetation through the same filter. The peak then falls on two months.</p>
<p>Look at the whole table and not only at the peak. After prewhitening, lag −2 is also just past the limit (−0.15 against 0.13). There is no real link there: with nine lags, one small false hit is not surprising.</p>
<p>A clean lag is still not proof of a cause. Rain and vegetation may both follow a third driver, such as El Niño.</p>`,
    codeSnippet: `import numpy as np
rng = np.random.default_rng(2)

def corr(a, b): return np.corrcoef(a, b)[0, 1]
def ar1(phi, n, m=1):
    x = np.zeros((m, n + 100)); e = rng.normal(size=x.shape)
    for i in range(1, n + 100): x[:, i] = phi*x[:, i-1] + e[:, i]
    return x[:, 100:]

# 1. UNRELATED series, 240 months each. How often does the usual test call them related?
limit = 1.96/np.sqrt(240)
print("memory   share of unrelated pairs called 'significant'")
for phi in (0, .5, .9, 1.0):
    a, b = ar1(phi, 240, 2000), ar1(phi, 240, 2000)
    print(f"{phi:5.1f}   {np.mean([abs(corr(x, y)) > limit for x, y in zip(a, b)]):.0%}")

# 2. A REAL link: vegetation answers rain two months later (simulated)
rain = ar1(.7, 240)[0]
veg = np.zeros(240)
for i in range(2, 240): veg[i] = .6*veg[i-1] + .5*rain[i-2] + rng.normal(0, .8)

# Prewhiten: remove the memory of rain, and pass vegetation through the SAME filter
phi = corr(rain[1:], rain[:-1])
r_w, v_w = rain[1:] - phi*rain[:-1], veg[1:] - phi*veg[:-1]
print(f"\\nlag   raw   prewhitened   (limit {limit:.2f})")
for lag in range(-2, 7):
    pair = lambda a, b: corr(a[:len(a)-lag], b[lag:]) if lag >= 0 else corr(a[-lag:], b[:lag])
    print(f"{lag:3d}  {pair(rain, veg):5.2f}   {pair(r_w, v_w):5.2f}")`,
  },
  {
    id: "ts-forecast",
    title: "08 - Forecasts, and How to Test Them Honestly",
    description: "Two simple forecasts to beat, rolling validation, and a random forest that only looks good in the wrong test.",
    language: Language.PYTHON,
    category: "Time Series & Remote Sensing",
    level: "Advanced",
    createdAt: "2026-12-24",
    image: "/images/tutorials/ts-forecast.svg",
    content: `<p>A forecast is useful only if it beats something simple. For environmental series there are two simple rivals, and many published models do not mention them.</p>
<ul><li><strong>Climatology:</strong> the usual value for that month. It is hard to beat far ahead.</li>
<li><strong>Persistence:</strong> the anomaly stays as it is now. It is hard to beat next month.</li></ul>
<p>Damped persistence combines both: today's anomaly fades towards zero at the rate that the memory suggests. It has one parameter.</p>
<!--figure-->
<h2>Skill</h2>
<p>Skill compares your error with the error of climatology. 100% is perfect, and 0% means that the calendar alone does as well. For the sea off Peru, damped persistence has a skill of 86% one month ahead, 21% at six months and −6% at twelve. At one year, this model is worse than the calendar, so do not publish that part.</p>
<h2>Test forward in time</h2>
<p>Random cross-validation puts next year in the training set to predict last year. Use a rolling origin instead: stand at a date, use only what was known then, predict, move forward. Everything must respect that date, including the climatology, the scaling and the choice of features.</p>
<p>In the exercise, the same random forest scores R² = 0.11 with shuffled folds and −0.16 on the last 15 years. The second is the one that a user of the forecast would get.</p>
<h2>And neural networks?</h2>
<p>They can help when you have many series, such as thousands of pixels with weather data. For one series with 60 years of months, first beat damped persistence in a rolling test. Always give an interval as well: a forecast without one hides how little it may know.</p>`,
    codeSnippet: `import numpy as np
import statsmodels.api as sm

# REAL DATA: monthly sea temperature off Peru, 1950-2010 (Nino 1+2)
sst = sm.datasets.elnino.load_pandas().data.set_index("YEAR").values      # years x months
first = 30                                                                # train on 30 years, then move forward
rows = {h: [] for h in (1, 3, 6, 12)}
for year in range(first, len(sst) - 1):
    past = sst[:year]                                                     # only what was known at the time
    clim = past.mean(axis=0)
    a = (past - clim).ravel()
    phi = np.corrcoef(a[1:], a[:-1])[0, 1]
    for month in range(12):
        now = sst[year, month] - clim[month]
        for h in rows:
            y2, m2 = divmod(year*12 + month + h, 12)
            if y2 >= len(sst): continue
            target = sst[y2, m2] - clim[m2]
            rows[h].append((target, 0, now, phi**h*now))                  # truth, climatology, persistence, damped
print("Error in C, forecasts issued every month from 1980")
print("months ahead   climatology   persistence   damped   skill of damped")
for h, r in rows.items():
    r = np.array(r); e = np.sqrt(np.mean((r[:, 1:] - r[:, :1])**2, axis=0))
    print(f"{h:8d} {e[0]:15.2f} {e[1]:13.2f} {e[2]:10.2f} {1 - (e[2]/e[0])**2:12.0%}")`,
  },
  {
    id: "ts-capstone",
    title: "09 - Capstone: Watch a Place from Space",
    description: "Put the series together: monitor a real place with Landsat and Earth Engine, then audit a published trend.",
    language: Language.PYTHON,
    category: "Time Series & Remote Sensing",
    level: "Advanced",
    createdAt: "2026-12-24",
    image: "/images/tutorials/ts-capstone.svg",
    content: `<p>Now use your own place: a field, a wetland, a hill above your town. The script reads every clear Landsat 8 and 9 image of a point, learns its normal season and tells you when it stopped behaving normally.</p>
<!--figure-->
<h2>Before you run it</h2>
<ol><li>You need a free Google Earth Engine account and a project. Write your project name in the second line.</li>
<li>Change <code>POINT</code>. The example lies near the Ciénaga Grande de Santa Marta, Colombia.</li>
<li>Look at old images of the place and check that the training years, 2014 to 2019, were stable. If a change happened inside them, the model learns it as normal.</li></ol>
<p><strong>This script has no output on this page.</strong> It was tested with simulated images, where it found a planted change, but not against the live Earth Engine service. Your numbers depend on your place.</p>
<h2>Read the result with care</h2>
<ul><li><strong>Longest gap.</strong> A change inside a gap of four months cannot be dated better than four months.</li>
<li><strong>Model error.</strong> Above about 0.1 NDVI, the place has no stable season, and the alarm means little.</li>
<li><strong>A date.</strong> Open the images before and after it. Clearing, fire, flood and a missed cloud can all look the same in one number.</li>
<li><strong>"None".</strong> The change may be smaller than three errors, or slow. Go back to <a href="/tutorial/ts-trends">tutorial 04</a>.</li></ul>
<h2>Report it</h2>
<p>State the number of clear images per year, the training period, the rule for the alarm and what you saw in the images. With those four, somebody else can check your work.</p>`,
    codeSnippet: `import ee, numpy as np, pandas as pd
ee.Authenticate(); ee.Initialize(project="your-ee-project")            # <- change this
POINT = ee.Geometry.Point([-74.35, 10.85])                             # <- your place (longitude, latitude)
START, STABLE_UNTIL, END = 2014, 2020, 2026

def ndvi(im):
    """Landsat 8/9 surface reflectance, cloud and shadow masked."""
    ok = im.select("QA_PIXEL").bitwiseAnd(0b11111).eq(0)
    sr = im.select(["SR_B5", "SR_B4"]).multiply(0.0000275).add(-0.2).updateMask(ok)
    v = sr.normalizedDifference(["SR_B5", "SR_B4"]).reduceRegion(ee.Reducer.mean(), POINT.buffer(45), 30).get("nd")
    return ee.Feature(None, {"t": im.get("system:time_start"), "ndvi": v})

landsat = (ee.ImageCollection("LANDSAT/LC08/C02/T1_L2").merge(ee.ImageCollection("LANDSAT/LC09/C02/T1_L2"))
           .filterBounds(POINT).filterDate(f"{START}-01-01", f"{END}-12-31"))
rows = ee.FeatureCollection(landsat.map(ndvi)).filter(ee.Filter.notNull(["ndvi"])).getInfo()["features"]
d = pd.DataFrame([r["properties"] for r in rows]).sort_values("t")
date = pd.to_datetime(d.t, unit="ms"); d["year"] = date.dt.year + (date.dt.dayofyear - 1)/365.25

def design(t, k=2):
    return np.column_stack([np.ones_like(t), t - START] + [f(2*np.pi*j*t) for j in range(1, k + 1) for f in (np.cos, np.sin)])

t, y = d.year.values, d.ndvi.values
train = t < STABLE_UNTIL
c = np.linalg.lstsq(design(t[train]), y[train], rcond=None)[0]
rmse = np.sqrt(np.sum((y[train] - design(t[train]) @ c)**2)/(train.sum() - 6))
z = (y - design(t) @ c)/rmse
low = np.abs(z[~train]) > 3
three = np.flatnonzero(low[:-2] & low[1:-1] & low[2:])
print(f"{len(d)} clear images, longest gap {np.diff(t).max()*365:.0f} days, model error {rmse:.3f}")
print("Change confirmed from", round(t[~train][three[0]], 2) if len(three) else "none")`,
  },
];
