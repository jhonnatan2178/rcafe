"""Figures for the Risk, Time Series and El Niño tutorials, drawn from the variables of each tutorial's own code."""
import datetime, sys, textwrap
from common import *
from matplotlib.colors import ListedColormap
from matplotlib.patches import Patch, Rectangle

F = {}
fig_ = lambda f: F.setdefault(f.__name__.replace("_", "-"), f)
def axes(h, *a, **k): return plt.subplots(*a, figsize=(W, h), **k)
def hbar_labels(ax, y, v, fmt): [ax.annotate(fmt(b), (b, a), (5, 0), textcoords="offset points", va="center", fontsize=11) for a, b in zip(y, v)]

# ── Risk & Decision Analysis ────────────────────────────────────────────────
@fig_
def systems_risk_analysis(id):
    v = run(id); fig, ax = axes(3.1, 1, 3)
    for a, z, t in ((ax[0], v["prob"], "Probability"), (ax[1], v["conseq"], "Consequence")):
        im = a.imshow(z, cmap="viridis", vmin=0, vmax=1); a.set_title(t); im.cmap.set_bad(LIGHT)
        fig.colorbar(im, cax=a.inset_axes([.05, -.12, .9, .06]), orientation="horizontal", ticks=[0, .5, 1])
    colors = [LIGHT, "#FDE68A", "#F59E0B", "#7F1D1D"]
    ax[2].imshow(v["risk_class"], cmap=ListedColormap(colors), vmin=0, vmax=3); ax[2].set_title("Risk class")
    ax[2].legend(handles=[Patch(color=c, label=l) for c, l in zip(colors, ("No data", "Low", "Medium", "High"))], loc="upper center",
                 bbox_to_anchor=(.5, -.02), ncols=2, handlelength=1, columnspacing=1, fontsize=10.5)
    for a in ax: a.set(xticks=[], yticks=[]); [s.set_visible(False) for s in a.spines.values()]
    return fig

@fig_
def decision_analysis(id):
    v = run(id); fig, ax = axes(3.6); b = np.linspace(-60, 2, 125)
    x = v["emv_open"]; c = v["emv_close"]
    ax.hist(x[x < c], b, color=RED, label="Closing is better"); ax.hist(x[x >= c], b, color="#94A3B8", label="Keeping it open is better")
    ax.axvline(c, color=INK, lw=2, ls="--"); ax.set_ylim(0, ax.get_ylim()[1]*1.18)
    ax.annotate("Close the beach: −8", (c, ax.get_ylim()[1]*.95), (-6, 0), textcoords="offset points", ha="right")
    ax.set(xlabel="Expected value of keeping the beach open", ylabel="Samples", xlim=(-46, 3), title="100,000 samples of the two uncertain inputs"); ax.legend(loc="center left")
    return fig

@fig_
def hierarchical_holographic_modeling(id):
    v = run(id); hhm, reg = v["hhm"], v["register"]; fig, ax = axes(5.2)
    branches, items = list(hhm), list(reg); by = {b: 1 + i*2.6 for i, b in enumerate(branches)}
    items.sort(key=lambda i: np.mean([by[b] for b in reg[i]])); iy = {i: k for k, i in enumerate(items)}
    pal = [SKY, TEAL, "#7C3AED", AMBER, "#475569"]
    for b, c in zip(branches, pal):
        for i in hhm[b]: ax.plot([0, 1], [by[b], iy[i]], color=c, lw=2.6 if len(reg[i]) > 1 else 1.3, alpha=1 if len(reg[i]) > 1 else .55)
        ax.plot(0, by[b], "o", color=c, ms=9); ax.text(-.04, by[b], b, ha="right", va="center", color=c, weight="semibold")
    for i in items:
        two = len(reg[i]) > 1; ax.plot(1, iy[i], "s" if two else "o", color=RED if two else GREY, ms=9 if two else 6)
        ax.text(1.04, iy[i], i, va="center", color=RED if two else INK, weight="semibold" if two else "normal", fontsize=11)
    ax.set(xlim=(-1.02, 2.12), ylim=(12.7, -1.6)); ax.axis("off")
    ax.text(-.04, -1.2, "Viewpoint", ha="right", color=GREY); ax.text(1.04, -1.2, "Risk in the register", color=GREY)
    return fig

@fig_
def multiobjective_tradeoff(id):
    v = run(id); i = v["i"]; fig, ax = axes(3.7)
    ax.fill_between(v["risks"], v["costs"], 104, color=SKY, alpha=.08); ax.plot(v["risks"], v["costs"], "o-", color=SKY, ms=4)
    ax.plot(v["risks"][i], v["costs"][i], "D", color=RED, ms=11, mec="white")
    ax.annotate(f"Best compromise: treat {v['xs'][i]:.0%}\ncost {v['costs'][i]:.0f}, risk {v['risks'][i]:.3f}", (v["risks"][i], v["costs"][i]), (22, 6), textcoords="offset points")
    ax.text(.47, 55, "Possible, but worse than the curve", color=GREY); ax.text(.13, 8, "Not possible", color=GREY)
    ax.set(xlabel="Remaining contamination risk", ylabel="Treatment cost", xlim=(0, .95), ylim=(-3, 104), title="The noninferior frontier, one point per risk limit")
    return fig

@fig_
def uncertainty_sensitivity_analysis(id):
    v = run(id); fig, ax = axes(3.2, 1, 2, sharey=True); y = np.arange(3)
    st = [float(l.split()[-1]) for l in v["_printed"].splitlines()[1:4]]
    names = ["Discharge", "Flushing\ndays", "Decay\nrate"]
    ax[0].barh(y, v["oat"], color="#94A3B8", height=.55); hbar_labels(ax[0], y, v["oat"], lambda x: f"{x:.0f}"); ax[0].set(title="One at a time: output swing", xlim=(0, 165), yticks=y, yticklabels=names)
    ax[1].barh(y - .19, v["S1"], color=SKY, height=.34, label="Alone (first-order)"); ax[1].barh(y + .19, st, color="#7DD3FC", height=.34, label="With interactions (total)", hatch="///", edgecolor=SKY, lw=0)
    hbar_labels(ax[1], y - .19, v["S1"], lambda x: f"{x:.2f}"); hbar_labels(ax[1], y + .19, st, lambda x: f"{x:.2f}")
    ax[1].set(title="Sobol: share of the variance", xlim=(0, 1.02)); ax[1].legend(loc="upper center", bbox_to_anchor=(.45, -.1)); ax[0].invert_yaxis()
    return fig

@fig_
def risk_filtering_ranking_management(id):
    v = run(id); rows = sorted(v["rows"], key=lambda r: r[2]); fig, ax = axes(3.5); y = np.arange(len(rows))
    ax.hlines(y, [r[1] for r in rows], [r[2] for r in rows], color=LIGHT, lw=3)
    ax.plot([r[1] for r in rows], y, "o", color=GREY, ms=9, label="Expected loss, average year"); ax.plot([r[2] for r in rows], y, "D", color=RED, ms=9, label="Average of the worst 5% of years")
    hbar_labels(ax, y, [r[2] for r in rows], lambda x: f"  {x:.0f}")
    ax.set(yticks=y, yticklabels=[textwrap.fill(r[0], 24) for r in rows], xlim=(0, 158), xlabel="Loss, relative units"); ax.grid(axis="x"); ax.legend(loc="lower right")
    return fig

@fig_
def extreme_events_pmrm(id):
    v = run(id); fig, ax = axes(3.7); q = np.logspace(0, 5, 300)
    for d, c, n, ls in ((v["damage_A"], SKY, "Policy A", "-"), (v["damage_B"], RED, "Policy B", "--")):
        s = np.sort(d)[::-1]; k = np.arange(1, len(s) + 1); j = np.unique(np.geomspace(20, len(s), 400).astype(int)) - 1
        ax.plot(s[j], k[j]/len(s), color=c, lw=2.5, ls=ls, label=f"{n}: mean {d.mean():.1f}, worst-5% mean {np.sort(d)[-len(d)//20:].mean():.0f}")
    ax.axhline(.05, color=GREY, lw=1, ls=":"); ax.text(1.15, .055, "worst 5% of years", color=GREY, fontsize=11, va="bottom")
    ax.set(xscale="log", yscale="log", xlim=(1, 900), xlabel="Annual damage", ylabel="Probability of more damage", title="Same average, very different tails")
    ax.set_xticks([1, 10, 100], ["1", "10", "100"]); ax.set_yticks([1, .1, .01, .001, .0001], ["100%", "10%", "1%", "0.1%", "0.01%"]); ax.minorticks_off(); ax.legend(loc="lower left")
    return fig

@fig_
def multiobjective_decision_trees(id):
    v = run(id); fig, ax = axes(3.5)
    pts = sorted(((p["cost"], p["risk"], n) for n, p in v["candidates"].items()))
    ax.plot([p[0] for p in pts], [p[1] for p in pts], ":", color=GREY)
    for (c, r, n), col, m in zip(pts, (RED, TEAL, SKY), "sDo"):
        ax.plot(c, r, m, color=col, ms=12); ax.annotate(f"{n}\ncost {c:.1f}, risk {r:.1f}", (c, r), (12, 20 if n != "Always open" else 0), textcoords="offset points", va="center", color=col)
    ax.set(xlim=(0, 10.5), ylim=(0, 5), xlabel="Expected cost", ylabel="Expected health risk", title="No strategy beats another on both goals"); ax.grid()
    return fig

@fig_
def multiobjective_risk_impact_analysis(id):
    v = run(id); fig, ax = axes(4); ax.axis("off"); ax.set(xlim=(-.35, 3.6), ylim=(-.6, 3.75))
    P = {p["path"]: p for p in v["paths"]}; Y1 = {"event": 2.5, "no_event": .5}; word = {"event": "Event", "no_event": "No event"}
    p1 = {"event": .18, "no_event": .82}; k = 3
    for e1 in Y1:
        ax.plot([0, 1], [1.5, Y1[e1]], color=GREY, lw=1 + 5*p1[e1]); ax.text(.45, 1.5 + (Y1[e1] - 1.5)*.45 + (.2 if e1 == "event" else -.28), f"{p1[e1]:.0%}", ha="right")
        for e2 in Y1:
            p = P[f"{e1} -> {e2}"]; worst = p is v["worst"]; c = RED if worst else GREY; q = p["p"]/p1[e1]
            ax.plot([1, 2], [Y1[e1], k], color=c, lw=1 + 5*q); ax.text(1.5, (Y1[e1] + k)/2 + .13, f"{q:.0%}", ha="center", color=c if worst else INK)
            ax.plot(2, k, "o", color=c, ms=9); ax.text(2.1, k, f"{word[e2]}: risk {p['risk']:.0f}, cost {p['cost']:.0f}\n{p['p']:.1%} of the time".replace('-', '−'), va="center", color=c if worst else INK, weight="semibold" if worst else "normal"); k -= 1
        ax.plot(1, Y1[e1], "o", color=INK, ms=9); halo(ax.text(1, Y1[e1] + (.25 if e1 == "event" else -.3), word[e1], ha="center"))
    ax.plot(0, 1.5, "s", color=INK, ms=10); ax.text(0, 1.75, "Start", ha="center"); ax.text(1, 3.55, "Stage 1", ha="center", color=GREY); ax.text(2.1, 3.55, "Stage 2 and total", color=GREY)
    return fig

@fig_
def statistics_of_extremes_pmrm(id):
    v = run(id); fig, ax = axes(3.6); b = np.arange(44, 72, .75); e, m = v["ests"], v["missed"]
    ax.hist(np.clip(e, None, 71), b, color="#94A3B8", label="All 500 records"); ax.hist(e[m], b, color=RED, label=f"The {m.sum()} records with no extreme event")
    ax.axvline(v["true_f4"], color=INK, lw=2, ls="--"); ax.annotate(f"True value {v['true_f4']:.1f}", (v["true_f4"], ax.get_ylim()[1]*1.03), (6, 0), textcoords="offset points"); ax.set_ylim(0, ax.get_ylim()[1]*1.12)
    ax.set(xlabel="Estimated mean loss beyond the extreme threshold", ylabel="Records"); ax.legend(loc="center right")
    return fig

@fig_
def systems_based_guiding_principles(id):
    v = run(id); import re; fig, ax = axes(5.6); tut = ["Systems & risk", "Decision analysis", "HHM", "Trade-offs", "Uncertainty", "RFRM", "Extreme events", "Decision trees", "Risk impact", "Statistics of extremes"]
    short = ["Holism joins risk and systems", "One integrated process", "Models and state variables", "Several models, several views", "Subsystems share states", "Conflicting objectives", "Two kinds of uncertainty", "Rare, severe events", "Time frame", "Holistic, adaptive, sustained"]
    for r, (s, t) in enumerate(v["principles"]):
        for n in {int(x) for x in re.findall(r"\b(0\d|10)\b(?= -)", t)} | ({6} if t.startswith("06") else set()): ax.plot(n - 1, r, "s", color=AMBER, ms=20)
    ax.set(xlim=(-.5, 9.5), ylim=(9.5, -.5), xticks=range(10), yticks=range(10)); ax.set_xticklabels(tut, rotation=45, ha="left", rotation_mode="anchor"); ax.set_yticklabels([f"{i+1}. {s}" for i, s in enumerate(short)], fontsize=11)
    ax.xaxis.tick_top(); ax.tick_params(length=0); [s.set_visible(False) for s in ax.spines.values()]; ax.set_xticks(np.arange(-.5, 10), minor=True); ax.set_yticks(np.arange(-.5, 10), minor=True); ax.tick_params(which="minor", length=0); ax.grid(which="minor")
    return fig

# ── Time Series & Remote Sensing ────────────────────────────────────────────
@fig_
def ts_sampling(id):
    v = run(id); o, t = v["obs"], v["truth"]; fig, ax = axes(3.6)
    ax.plot(t.index, t, color=LIGHT, lw=2.5, label="Every day (truth)"); ax.plot(o.index, o, "o", color=SKY, ms=5, label="Clear images")
    for m, c, n, ls in ((t.mean(), INK, "True mean", "-"), (o.mean(), RED, "Mean of clear images", "--")): ax.axhline(m, color=c, lw=2, ls=ls, label=f"{n}, {m:.2f}")
    ax.set(xlim=(datetime.date(2015, 1, 1), datetime.date(2018, 12, 31)), ylabel="NDVI", ylim=(.24, .86), title="The first four of the ten simulated years"); ax.legend(loc="upper center", bbox_to_anchor=(.5, -.08), ncols=2)
    ax.xaxis.set_major_locator(matplotlib.dates.YearLocator()); ax.xaxis.set_major_formatter(matplotlib.dates.DateFormatter("%Y"))
    return fig

@fig_
def ts_decomposition(id):
    v = run(id); f = v["fit"]; fig, ax = axes(5.4, 4, 1, sharex=True)
    for a, s, n, c in zip(ax, (v["co2"], f.trend, f.seasonal, f.resid), ("Measured", "Trend", "Season", "Remainder"), (INK, RED, SKY, GREY)):
        a.plot(s.index, s, color=c, lw=1.4); a.set_title(n); a.set_ylabel("ppm")
    fig.align_ylabels(); return fig

@fig_
def ts_memory(id):
    v = run(id); r = v["r"]; fig, ax = axes(3.4); c = v["cut"]
    ax.bar(range(25), r, color=[SKY if k < c else "#94A3B8" for k in range(25)]); ax.axhline(0, color=INK, lw=1)
    ax.set(xlabel="Months apart", ylabel="Correlation", title="How long the sea off Peru remembers", xticks=range(0, 25, 3)); ax.text(9.6, .62, f"The memory fades after {c - 1} months,\nso {v['n']} months count as {v['n_eff']:.0f}")
    return fig

@fig_
def ts_trends(id):
    v = run(id); L = [l.replace("%", "").split() for l in v["_printed"].splitlines()[1:4]]; x = np.arange(3); fig, ax = axes(3.4, 1, 2, width_ratios=[1.1, 1])
    for k, (n, c, h) in enumerate((("Plain test", RED, None), ("Corrected test", SKY, "///"))):
        y = [int(l[k + 1]) for l in L]; ax[0].bar(x + (k - .5)*.38, y, .36, color=c, label=n, hatch=h, edgecolor="white", lw=0)
        for a, b in zip(x, y): ax[0].text(a + (k - .5)*.38, max(b, 5) + .5, f"{b}%", ha="center", fontsize=10.5)
    ax[0].axhline(5, color=INK, ls="--", lw=1.3, label="Promised: 5%"); ax[0].set(xticks=x, xticklabels=[l[0] for l in L], xlabel="Memory between years", ylabel="False trends, %", ylim=(0, 35), title="Trends found where none exists"); ax[0].legend(loc="upper left", fontsize=10.5)
    s = np.linspace(.01, .05, 60)
    for phi, c, ls in ((0, GREY, ":"), (.4, SKY, "-")): ax[1].plot(s, v["years"](.002, s, phi), color=c, lw=2.4, ls=ls); ax[1].text(.0345, v["years"](.002, .035, phi) + (2.6 if phi else -3.6), f"memory {phi}", color=c, ha="right" if phi else "left")
    ax[1].set(xlabel="Monthly noise, NDVI", ylabel="Years of data", title="Years to detect 0.002 a year"); return fig

@fig_
def ts_breaks(id):
    v = run(id); y, q, k = v["year"], v["q"], v["k"]; fig, ax = axes(3.7)
    ax.plot(y, q, "o-", color="#94A3B8", ms=4, lw=1, label="Yearly flow"); ax.plot(y, np.polyval(np.polyfit(y, q, 1), y), ":", color=GREY, lw=2.5, label="Line (BIC 1010)")
    ax.plot(y[:k], np.full(k, q[:k].mean()), color=RED, lw=3, label="Step (BIC 982, fits better)"); ax.plot(y[k:], np.full(len(y) - k, q[k:].mean()), color=RED, lw=3)
    ax.axvline(1898.5, color=INK, lw=1, ls="--"); ax.text(1900, 1395, "Change after 1898"); ax.set(ylabel="Flow at Aswan, 10⁸ m³", ylim=(420, 1450)); ax.legend(loc="upper center", bbox_to_anchor=(.5, -.08), ncols=3, columnspacing=1.2)
    return fig

@fig_
def ts_harmonics(id):
    v = run(id); t, y = v["t"], v["y"]; g = np.linspace(2016, 2022, 900); m = v["design"](g, 2) @ v["c"]; e = 3*v["rmse"]; fig, ax = axes(3.7); bad = np.zeros(len(t), bool); bad[v["new"]] = v["low"]
    ax.fill_between(g, m - e, m + e, color=SKY, alpha=.15, lw=0, label="Model ± 3 errors"); ax.plot(g, m, color=SKY, lw=1.6); ax.plot(t[~bad], y[~bad], "o", color=GREY, ms=4, label="Image"); ax.plot(t[bad], y[bad], "D", color=RED, ms=5, label="Unusual image")
    ax.axvline(2020, color=INK, lw=1, ls="--"); ax.text(2019.95, .915, "model learns here", ha="right"); ax.text(2020.05, .915, "model checks here")
    ax.set(ylabel="NDVI (simulated)", ylim=(.1, .97), xlim=(2016, 2022)); ax.legend(loc="upper center", bbox_to_anchor=(.5, -.08), ncols=3, columnspacing=1.2); return fig

@fig_
def ts_links(id):
    v = run(id); p = v["_printed"].splitlines(); sh = [int(l.split()[1][:-1]) for l in p[1:5]]; L = np.array([[float(x) for x in l.split()] for l in p[-9:]]); fig, ax = axes(3.6, 1, 2, width_ratios=[1, 1.35])
    ax[0].bar(range(4), sh, color="#94A3B8", width=.6); [ax[0].text(i, s + 1.5, f"{s}%", ha="center") for i, s in enumerate(sh)]
    ax[0].axhline(5, color=INK, ls="--", lw=1.3); ax[0].set(xticks=range(4), xticklabels=["0", "0.5", "0.9", "1"], xlabel="Memory of the series", ylabel="Unrelated pairs, %", ylim=(0, 95), title="Called related by mistake")
    ax[1].axhspan(-v["limit"], v["limit"], color=GRID, lw=0); ax[1].plot(L[:, 0], L[:, 1], "o--", color=GREY, label="Raw"); ax[1].plot(L[:, 0], L[:, 2], "D-", color=SKY, lw=2.4, label="Memory removed"); ax[1].axvline(2, 0, .7, color=RED, lw=1.3, ls=":")
    ax[1].set(xlabel="Vegetation lags rain by, months", ylabel="Correlation", xticks=range(-2, 7), ylim=(-.25, 1.12), title="The real delay is two months"); ax[1].legend(loc="upper left", fontsize=10.5); return fig

@fig_
def ts_forecast(id):
    v = run(id); hs = list(v["rows"]); E = np.array([np.sqrt(np.mean((np.array(r)[:, 1:] - np.array(r)[:, :1])**2, axis=0)) for r in v["rows"].values()]); fig, ax = axes(3.6)
    for k, (n, c, m, ls) in enumerate((("Climatology", GREY, "s", ":"), ("Persistence", AMBER, "o", "--"), ("Damped persistence", SKY, "D", "-"))): ax.plot(hs, E[:, k], ls, marker=m, color=c, lw=2.4, ms=8, label=n)
    ax.set(xticks=hs, xlabel="Months ahead", ylabel="Typical error, °C", ylim=(0, 1.8), title="Forecasts of the sea off Peru, issued from 1980"); ax.grid(axis="y"); ax.legend(loc="lower right"); return fig

@fig_
def ts_capstone(id):
    """The satellite part needs an Earth Engine account, so the same model runs here on simulated images."""
    r = np.random.default_rng(11); t = np.sort(r.uniform(2014, 2025.9, 230)); t = t[r.random(len(t)) > .45 + .3*np.cos(2*np.pi*(t - .75))]
    y = .62 + .10*np.cos(2*np.pi*(t - .85)) + .05*np.cos(4*np.pi*(t - .4)) + r.normal(0, .035, len(t)); g = t > 2022.6; y[g] -= .28*np.exp(-(t[g] - 2022.6)/2.2)
    import json, pandas as pd; code = json.loads((CACHE / "code.json").read_text())[id]["code"]
    v = run(id, {"np": np, "d": pd.DataFrame({"year": t, "ndvi": y}), "START": 2014, "STABLE_UNTIL": 2020}, verify=False, code=code[code.index("def design("):])
    G = np.linspace(2014, 2026, 1200); m = v["design"](G) @ v["c"]; e = 3*v["rmse"]; bad = (np.abs(v["z"]) > 3) & (t >= 2020); fig, ax = axes(3.7)
    ax.fill_between(G, m - e, m + e, color=SKY, alpha=.15, lw=0, label="Model ± 3 errors"); ax.plot(G, m, color=SKY, lw=1.2); ax.plot(t[~bad], y[~bad], "o", color=GREY, ms=4, label="Clear image"); ax.plot(t[bad], y[bad], "D", color=RED, ms=5, label="Unusual image")
    x = t[~v["train"]][v["three"][0]]; ax.axvline(x, color=RED, ls="--", lw=1.5); ax.text(x - .12, .93, f"Change confirmed from {x:.1f}", ha="right"); ax.set(ylabel="NDVI (simulated)", ylim=(.2, .98), xlim=(2014, 2026)); ax.legend(loc="upper center", bbox_to_anchor=(.5, -.08), ncols=3, columnspacing=1.2); return fig

# ── El Niño in Bogotá ───────────────────────────────────────────────────────
@fig_
def nino_ocean(id):
    v = run(id); x = v["x"]; fig, ax = axes(3.6)
    ax.fill_between(x.index, x.clip(lower=0), 0, color=RED, lw=0, alpha=.85, label="Warmer than usual"); ax.fill_between(x.index, x.clip(upper=0), 0, color=SKY, lw=0, alpha=.85, label="Cooler than usual"); ax.axhline(.5, color=INK, lw=1, ls="--", label="Limit, +0.5 °C")
    for (s, n, p), (dx, ha) in zip(v["events"][:5], ((-4, "right"), (4, "left"), (0, "center"), (0, "center"), (0, "center"))): d = x[s:].iloc[:n].idxmax(); ax.annotate(f"{s:%Y}–{(s.year + 1) % 100:02d}", (d, p), (dx if ha != "center" else 0, 5), textcoords="offset points", ha="center")
    ax.set(ylabel="Difference from usual, °C", ylim=(-2.8, 5.2), title="Sea temperature off Peru (Niño 1+2), three-month means"); ax.legend(loc="upper center", bbox_to_anchor=(.5, -.08), ncols=3, columnspacing=1.2); return fig

@fig_
def nino_heat(id):
    v = run(id); f = v["surface_minus_air"]; fig, ax = axes(3.7); e = np.linspace(0, .7, 50)
    ax.plot(e*100, f(e), color=GREY, lw=2, label="Normal month"); ax.plot(e*100, f(e, 475), color=RED, lw=2, ls="--", label="Drought")
    for (c, r, en), col, x0 in (((.20, .60, 450), GREY, 68), ((.15, .35, 475), RED, 41)):
        a, b = f(c, en), f(r, en); ax.plot([c*100, r*100], [a, b], "o", color=col, ms=10, zorder=5); ax.plot([c*100, x0], [a, a], ":", color=col, lw=1); ax.annotate("", (x0, a), (x0, b), arrowprops=dict(arrowstyle="<->", color=col, lw=1.6)); ax.text(x0 + 1.2, (a + b)/2, f"{a - b:.1f} °C", color=col if col == RED else INK, va="center", weight="semibold")
        ax.annotate("City", (c*100, a), (0, 11 if col == RED else -15), textcoords="offset points", ha="center"); ax.annotate("Countryside", (r*100, b), (-8, -13), textcoords="offset points", ha="right")
    ax.set(xlabel="Share of the energy used to evaporate water, %", ylabel="Surface minus air, °C", xlim=(0, 80), ylim=(4, 22), title="Drought heats both, but the countryside more"); ax.legend(loc="upper right"); return fig

@fig_
def nino_trees(id):
    v = run(id); t, s, sq = v["trees"], v["surface"], v["square"]; w = v["within"]; pick = v["rng"].choice(len(t), 1800, replace=False); fig, ax = axes(3.7, 1, 2)
    im = ax[0].scatter(t[pick], s[pick], c=v["hills"][pick], cmap="viridis_r", s=6, lw=0); X, Y = w(t), w(s); ax[1].scatter(X[pick], Y[pick], c=v["hills"][pick], cmap="viridis_r", s=6, lw=0)
    for a, x, y, n in ((ax[0], t, s, "All blocks"), (ax[1], X, Y, "Only neighbours")): p = np.polyfit(x, y, 1); g = np.percentile(x, [1, 99]); a.plot(g, np.polyval(p, g), color=RED, lw=3); a.set_title(f"{n}: {10*p[0]:+.2f} °C".replace("-", "−"))
    ax[0].set(xlabel="Tree cover, %", ylabel="Surface temperature, °C"); ax[1].set(xlabel="Tree cover against neighbours, points", ylabel="Against neighbours, °C")
    cb = fig.colorbar(im, ax=ax, orientation="horizontal", ticks=[.02, .98], aspect=40, shrink=.6, pad=.02); cb.ax.set_xticklabels(["west of the city", "next to the hills"]); return fig

@fig_
def nino_air(id):
    v = run(id); b = v["box"]; n0 = b(); names = ["Normal month", "Deeper mixing", "Half of the rain", "More smoke", "All three"]; C = [n0, b(mixing=1488), b(rainy_hours=.05), b(smoke=5.), b(mixing=1488, rainy_hours=.05, smoke=5.)]
    fig, ax = axes(3.3); y = np.arange(5); ax.barh(y, C, color=[GREY, TEAL, "#D6A36B", "#D6A36B", RED], height=.62); ax.axvline(n0, color=INK, ls="--", lw=1.2)
    for i, c in enumerate(C): ax.text(c + .3, i, f"{c:.1f}" + (f"  ({100*(c/n0 - 1):+.0f}%)".replace("-", "−") if i else ""), va="center", bbox=dict(fc="white", ec="none", pad=1))
    ax.set(yticks=y, yticklabels=names, xlim=(0, 24), xlabel="PM2.5, µg/m³ (illustrative)"); ax.invert_yaxis(); return fig

@fig_
def nino_rain(id):
    v = run(id); y = v["years"].loc[:2025]; hot = {1983: "1983", 1998: "1998", 2017: "2017", 2023: "2023", 2025: "2025", 2016: "2016"}
    fig, ax = axes(5.2, 2, 1, sharex=True, sharey=True)
    for a, k, t in ((ax[0], "coast", "Coast"), (ax[1], "amazon", "Amazon")):
        a.bar(y.index, y[k], width=.78, color=["#94A3B8" if q not in hot or q == 2016 else TEAL for q in y.index] if k == "coast" else "#94A3B8"); a.axhline(100, color=INK, ls="--", lw=1.2); a.set_title(t); a.set(ylim=(0, 240), yticks=[0, 100, 200], xlim=(1980, 2026))
    for q, n in hot.items():
        if q != 2016: ax[0].text(q, y.coast[q] + 5, n, ha="center", fontsize=11)
    ax[0].annotate("2016", (2016, y.coast[2016]), (2013, 150), ha="center", fontsize=11, arrowprops=dict(arrowstyle="-", color=INK, lw=1))
    fig.supylabel("rain of the year, % of normal", fontsize=12); return fig

if __name__ == "__main__":
    for id, f in F.items():
        if len(sys.argv) > 1 and id not in sys.argv[1:]: continue
        save(f(id), id); print(id)
