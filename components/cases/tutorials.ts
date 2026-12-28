// Environmental Case Files: one real problem per tutorial, solved step by step.
// The outputs come from running the code shown next to them.
import { Language, type TutorialSection } from "../../types";

export const CASES: TutorialSection[] = [
  {
    id: "mapocho-mine-spill",
    title: "What Does an Environmental Engineer Do? A Mine Spill in Santiago",
    description: "Follow a real mine spill from satellite image to final report: dilution, river sensors, a mass balance and an honest test.",
    language: Language.PYTHON,
    category: "Environmental Case Files",
    level: "Intermediate",
    createdAt: "2026-12-27",
    image: "/images/tutorials/figures/mapocho-hero.webp",
    content: `<p>In November 2026, solution from the Los Bronces copper mine began to spill into the river that crosses Santiago, Chile. Water plants closed, farmers lost their irrigation water, and numbers flew in every direction. This is the kind of problem that environmental engineers work on.</p>
<p>We will work through it as one of them would, in seven steps, with real public data. The case is still open. This page uses measurements up to 23 December 2026, and the river authority has not validated them yet.</p>
<h2>1. Turn worry into a question</h2>
<p>"Is the river poisoned?" cannot be measured. These questions can:</p>
<ul><li>When did spilled water pass, and how strong was it?</li>
<li>How much metal went down the river?</li>
<li>Do the reported numbers agree with the measured ones?</li></ul>
<h2>2. Know the place</h2>
<p>The mine lies high in the Andes. Its water drains to the San Francisco river, which joins the Molina to form the Mapocho. The state river gauge at Los Almendros stands just before the city, so whatever comes from the mine passes there.</p>
<p>On 25 November <a href="https://es.euronews.com/2026/12/25/chile-frena-vertido-toxico-rio-mapocho-lleva-anglo-american-ante-justicia-tras-mes-derrame" target="_blank" rel="noopener noreferrer">a power failure stopped the pumps</a>, and ponds with acid solution overflowed. More discharges followed until 20 December. The solution carries copper and manganese. We follow manganese, because it has the most measurements.</p>
<h2>3. Look from above</h2>
<p>Satellite images show the setting: how fast the snow melted and how the ponds grew. They do not show metals. The San Francisco river is only a few Sentinel-2 pixels wide, and clouds hid the largest pulse, on 19 December. So the satellite tells us where to look, and the river has to tell us the rest.</p>
<p>Can you at least see the river change colour? A little. Olivares measured the green light of the river in 1-km pieces and compared it with three early dates. By 3 December the San Francisco and the upper Mapocho had brightened by about 25 %, but the Molina river, which the spill did not reach, had also brightened by about 15 %. The extra change is roughly 10 points, above the 2 to 6 % scatter between the early dates. A good test always needs a control like this one. It is a hint, not a measurement: only a few pieces of river back it, 3 December had 32 % cloud, and nobody measured turbidity at the river to check it. Metal flocs could explain it, but this data cannot prove that. The notebook repeats the calculation.</p>
<!--figure-->
<h2>4. Mix it on paper first</h2>
<p>Before any model, an engineer does one line of arithmetic. The metal that enters equals the metal that flows on, diluted:</p>
<p><strong>concentration in the river = spill flow × spill concentration ÷ total flow</strong></p>
<p>In the figure above, a discharge of 4 litres per second is enough to reach Chile's irrigation limit for manganese, 0.2 mg/L. That is about one bathtub every 40 seconds, against a river of 18,000 litres per second. The flow of the river hardly changes, which is why a flood model such as HEC-RAS would not help here. The problem is chemical and not hydraulic.</p>
<h2>5. Listen to the river</h2>
<p>Nobody measures manganese every hour. But the gauge records <strong>electrical conductivity</strong>, which rises when salts and metals arrive. The code below uses it in two ways:</p>
<ul><li><strong>As an alarm.</strong> The sensor data start on 2 December, a week after the first spill. Seven periods stand out since then. The longest lasted 129 hours, and the strongest came on 19 December, when the pH fell to 4.2.</li>
<li><strong>As a stand-in for manganese.</strong> Laboratory samples with both values give the conversion.</li></ul>
<p>Then comes the step that many reports skip: a <strong>test with samples that the fit has not seen</strong>. The result is not flattering. On 4 December our line predicts 21 mg/L and the state laboratory measured 15.4. On the quiet days it predicts almost nothing, although some manganese was still there.</p>
<h2>6. Check whether the numbers agree</h2>
<p>For 4 December, the discharge and the concentration that the company reported would give about 29 mg/L. The laboratory measured 15.4, about half. That does not tell us who is wrong. There are at least three explanations:</p>
<ul><li>Part of the manganese settled on the river bed before the gauge.</li>
<li>The spill was weaker at other hours than when it was sampled.</li>
<li>The discharge was smaller than reported. It was calculated from the water balance of the plant, without a flow meter.</li></ul>
<p>An engineer lists the explanations, says which measurement would separate them, and stops there. Here it would be a flow meter at the discharge and samples along the river at the same hour. Questions of blame belong to the courts, where the case is now.</p>
<h2>7. Say what to do, and how sure you are</h2>
<p>A useful report is short:</p>
<ul><li><strong>What we know.</strong> Seven periods of high conductivity passed the gauge from 2 to 23 December. On 19 December the pH fell to 4.2, far below the usual 6.5 to 8.5.</li>
<li><strong>What we estimate.</strong> Between 3 and 21 December, roughly 130 to 200 tonnes of dissolved manganese passed. The range is wide because our line failed part of its test.</li>
<li><strong>What we cannot say.</strong> Whether the water is safe to drink, how fish and soil will recover, or what lies on the river bed. Those need other samples and other specialists.</li>
<li><strong>What we would do.</strong> Put a conductivity sensor close to the mine. The water needs about eight hours to reach Los Almendros, and that is enough time to close intakes. The exercise shows how to work it out.</li></ul>
<p>One more habit: ask what was normal. In 2026, before the spill, the river near the junction already carried a median of about 0.6 mg/L of dissolved manganese, according to Olivares, above the irrigation limit. This valley holds a huge copper deposit. "Back to normal" and "clean" are different goals, and the report has to say which one it means.</p>
<h2>So what does an environmental engineer do?</h2>
<p>Connects a mine, a river and a city with a few measurements, checks the numbers against each other, and says clearly how far they can be trusted. The tools change with the case. The habit of testing does not.</p>
<p><em>The data were collected by Guillermo A. Olivares, whose <a href="https://gaolivaresm.github.io/mapocho-2026/" target="_blank" rel="noopener noreferrer">open report</a> goes much further, with a full mass balance and a transport model down to the sea. This tutorial uses his files and a simpler method, so small differences are expected.</em></p>`,
    codeSnippet: `import numpy as np, pandas as pd
DATA = "https://raw.githubusercontent.com/gaolivaresm/mapocho-2026/e73fd8b/data/"      # Olivares (2026), fixed version
river = pd.read_csv(DATA + "dga/dga_los_almendros_horario.csv", parse_dates=["t"], index_col="t")
lab = pd.read_csv(DATA + "muestras/mn_oficial.csv", parse_dates=["fecha_hora"])
lab.columns = ["place", "t", "mn_total", "mn", "ec", "source"]
lab = lab.dropna(subset=["mn", "ec"]).drop_duplicates(["place", "mn", "ec"])

# 1. Listen to the river: a pulse is two hours or more with conductivity well above normal
ec = river.CE_media.dropna()
base = ec[ec < 300].median()
high = ec > base + 60
print(f"Normal conductivity: {base:.0f} uS/cm. Pulses at the gauge:")
for _, p in ec[high].groupby((~high).cumsum()[high]):
    if len(p) >= 2: print(f"  {p.index[0]:%d %b %H:%M}, {len(p):3d} h, peak {p.max():5.0f} uS/cm, lowest pH {river.pH_min[p.index].min():.1f}")

# 2. Turn conductivity into manganese, with samples taken upstream of the gauge
own = lab.place == "Los Almendros DGA"                          # the gauge's own samples are kept for the test
fit = lambda s: ((s.ec - base)*s.mn).sum()/((s.ec - base)**2).sum()      # line through zero: no extra salt, no metal
acid = lambda t: t >= pd.Timestamp("2026-12-19")                # from that day the spill was mostly acid solution
one, k1, k2 = fit(lab[~own]), fit(lab[~own & ~acid(lab.t)]), fit(lab[~own & acid(lab.t)])
print(f"\\nManganese per 1,000 uS/cm above normal: {1000*k1:.0f} mg/L before 19 Dec ({(~own & ~acid(lab.t)).sum()} samples), {1000*k2:.0f} after ({(~own & acid(lab.t)).sum()})")
for s in lab[own].itertuples():
    print(f"  test {s.t:%d %b}: one line {one*max(s.ec - base, 0):4.1f}, two lines {k1*max(s.ec - base, 0):4.1f}, measured {s.mn:4.1f} mg/L")

# 3. Mass that passed the gauge from 3 to 21 December
now = river["2026-12-03":"2026-12-21"]
def tonnes(k1, k2):
    k = np.where(acid(now.index), k2, k1)
    return (now.Q*k*(now.CE_media - base).clip(lower=0)*3600/1e6).sum()  # g/s to tonnes per hour
up = lab[~own]; boot = []
for i in range(1000):                                           # resample the laboratory samples
    s = up.sample(frac=1, replace=True, random_state=i); a = acid(s.t)
    if a.sum() > 1: boot.append(tonnes(fit(s[~a]), fit(s[a])))
print(f"\\nDissolved manganese, 3-21 Dec: {tonnes(k1, k2):.0f} t (90% interval of the fit: {np.percentile(boot, 5):.0f} to {np.percentile(boot, 95):.0f})")
s = lab[own].iloc[0]; ratio = s.mn/(k1*(s.ec - base))                # what the main test sample says about our line
print(f"If the 4 December test is right for the whole period: {tonnes(k1, k2)*ratio:.0f} t")

# 4. Do the reported numbers agree? 4 December: company flow and effluent, gauge flow, state laboratory
q_spill, c_spill, q_river, measured = .596, 902, river.Q["2026-12-04"].mean(), 15.4      # m3/s and mg/L
mixed = q_spill*c_spill/(q_river + q_spill)
print(f"\\n4 Dec: the reported discharge would give {mixed:.0f} mg/L, the laboratory measured {measured}")`,
  },
];
