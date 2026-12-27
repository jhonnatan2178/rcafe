"""Figures of the Mapocho case. Needs a clone of github.com/gaolivaresm/mapocho-2026 (commit e73fd8b) in MAPOCHO."""
from common import *
from PIL import Image
SRC = pathlib.Path(os.environ["MAPOCHO"]); IMG = SRC / "report/img"
CREDIT = "Contains modified Copernicus Sentinel data (2026)"
day = matplotlib.dates.DateFormatter("%-d %b")
def bare(a): a.set(xticks=[], yticks=[]); [s.set_visible(False) for s in a.spines.values()]

def place_map():
    geo, im = json.loads((SRC / "report/geo.json").read_text()), Image.open(IMG / "base_28nov.jpg"); w, h = im.size
    fig, ax = plt.subplots(figsize=(6.6, 6.6*h/w)); ax.imshow(im); ax.set(xlim=(0, w), ylim=(h, 0)); bare(ax)
    for name, lines in geo["rios"].items():
        for l in lines: ax.plot(*np.array(l).T*np.array([[w], [h]]), color="#7DD3FC", lw=2.2)
    P = lambda x, y: (x*w, y*h); dark = dict(fc="#0F172A", ec="none", alpha=.78, pad=3)
    def mark(x, y, t, d, ha, c="white"): ax.plot(*P(x, y), "o", color=c, ms=10, mec="#0F172A", mew=1.5); ax.annotate(t, P(x, y), d, textcoords="offset points", ha=ha, va="center", color="white", weight="semibold", fontsize=11, bbox=dark)
    (gx, gy), (jx, jy) = geo["puntos"]["Mapocho en Los Almendros (DGA 05722002-3)"], geo["puntos"]["Junta San Francisco + Molina (nace el Mapocho)"]
    mark(gx, gy, "River gauge\nLos Almendros", (-6, -30), "center", "#FBBF24"); mark(jx, jy, "The Mapocho\nstarts here", (10, 34), "right")
    mark(.80, .20, "Los Bronces mine", (0, -20), "center", "#FCA5A5")
    for x, y, t in ((.13, .93, "Santiago"), (.70, .60, "San Francisco river"), (.80, .865, "Molina river")): ax.annotate(t, P(x, y), ha="center", color="white", fontsize=11, bbox=dark)
    km = w/39.1; ax.plot([w*.05, w*.05 + 5*km], [h*.06]*2, color="white", lw=4); ax.text(w*.05 + 2.5*km, h*.045, "5 km", color="white", ha="center", va="bottom", weight="semibold")
    save(fig, "mapocho-map")

def satellite():
    fig, ax = plt.subplots(1, 2, figsize=(W, 3.2))
    for a, f, t in zip(ax, ("2026-10-29", "2026-11-28"), ("29 October 2026", "28 November 2026")):
        im = Image.open(IMG / f"faena_{f}.jpg").crop((200, 200, 750, 600)); a.imshow(im); a.set_title(t); bare(a)
        a.add_patch(plt.Rectangle((255, 105), 150, 80, fill=False, ec=RED, lw=2))
    ax[1].annotate("ponds in the pit", (330, 188), (370, 290), color="white", weight="semibold", ha="center", bbox=dict(fc="#0F172A", ec="none", alpha=.78, pad=3), arrowprops=dict(arrowstyle="-", color=RED, lw=2))
    save(fig, "mapocho-satellite")
    im = Image.open(IMG / "faena_2026-11-28.jpg").convert("RGB").crop((0, 150, 900, 620)); im.save(OUT / "mapocho-hero.webp", quality=85, method=6)

def river(v):
    r, base = v["river"]["2026-12-02":], v["base"]; fig, ax = plt.subplots(2, 1, figsize=(W, 5), sharex=True, height_ratios=[1.6, 1])
    ax[0].fill_between(r.index, base, r.CE_media.where(r.CE_media > base + 60), color=RED, alpha=.18, lw=0); ax[0].plot(r.index, r.CE_media, color=RED, lw=2); ax[0].axhline(base, color=INK, lw=1.2, ls="--")
    ax[0].text(r.index[-1], base - 40, "normal, 260", ha="right", va="top"); ax[0].set(ylabel="Conductivity, µS/cm", ylim=(0, 2000), title="The pulses stand out in the conductivity")
    ax[1].plot(r.index, r.pH_min, color=SKY, lw=2); ax[1].axhspan(6.5, 8.5, color=GRID, lw=0, zorder=0); ax[1].text(r.index[-1], 8.4, "usual range for rivers, 6.5 to 8.5", ha="right", va="top", fontsize=10.5); ax[1].set(ylabel="pH", ylim=(4, 9.2))
    ax[1].xaxis.set_major_formatter(day); ax[1].xaxis.set_major_locator(matplotlib.dates.DayLocator(interval=3)); fig.align_ylabels(); save(fig, "mapocho-river")

def samples(v):
    lab, own, base, late = v["lab"], v["own"], v["base"], v["acid"](v["lab"].t); fig, ax = plt.subplots(figsize=(W, 4)); x = np.linspace(0, 2700, 10)
    for m, k, c, mk, ls, n in ((~own & ~late, v["k1"], SKY, "o", "-", "Before 19 December"), (~own & late, v["k2"], AMBER, "s", "--", "From 19 December, mostly acid")):
        ax.plot(lab.ec[m], lab.mn[m], mk, color=c, ms=6, alpha=.75, mew=0, label=n); ax.plot(base + x, k*x, ls, color=c, lw=1.8)
    ax.plot(lab.ec[own], lab.mn[own], "D", color=RED, ms=9, mec="white", label="At the gauge: kept for the test"); s = lab[own].iloc[0]
    ax.annotate("4 December: measured 15.4,\nthe line says 21", (s.ec, s.mn), (1330, 5), va="center", arrowprops=dict(arrowstyle="-", color=RED), color=RED)
    ax.set(xlim=(150, 3000), ylim=(-2, 92), xlabel="Conductivity, µS/cm", ylabel="Dissolved manganese, mg/L"); ax.legend(loc="upper left"); save(fig, "mapocho-samples")

if __name__ == "__main__":
    v = run("mapocho-mine-spill"); place_map(); satellite(); river(v); samples(v)
