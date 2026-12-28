"""Shared style, map helpers and code runner for the tutorial figures."""
import contextlib, io, json, os, pathlib, urllib.request
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np

HERE = pathlib.Path(__file__).parent
CACHE = HERE / ".cache"
OUT = HERE.parents[1] / "public/images/tutorials/figures"
INK, GREY, LIGHT, GRID = "#1E293B", "#64748B", "#CBD5E1", "#E2E8F0"
TEAL, AMBER, SKY, RED = "#0F766E", "#B45309", "#0369A1", "#B91C1C"
LAND, SEA = "#EEF0E8", "#DCEAF3"
W = 7.4                                     # inches: the width of the text column on the site

plt.rcParams.update({
    "font.family": ["Inter", "DejaVu Sans"], "font.size": 12, "axes.titlesize": 12, "axes.labelsize": 12,
    "legend.fontsize": 11, "xtick.labelsize": 10.5, "ytick.labelsize": 10.5, "axes.titlelocation": "left",
    "axes.titleweight": "medium", "axes.titlepad": 9, "legend.frameon": False,
    "axes.spines.top": False, "axes.spines.right": False, "axes.edgecolor": GREY, "text.color": INK,
    "axes.labelcolor": INK, "xtick.color": GREY, "ytick.color": GREY, "xtick.labelcolor": INK, "ytick.labelcolor": INK,
    "axes.axisbelow": True, "grid.color": GRID, "figure.constrained_layout.use": True, "savefig.facecolor": "white",
})


def save(fig, name):
    OUT.mkdir(parents=True, exist_ok=True)
    for ax in fig.axes:                     # GeoPandas adds these by itself
        if "Geodetic" in ax.get_xlabel() or "[metre]" in ax.get_xlabel(): ax.set(xlabel="", ylabel="")
    fig.savefig(OUT / f"{name}.webp", dpi=200, pil_kwargs={"quality": 88, "method": 6}, bbox_inches="tight", pad_inches=0.12)
    if "check" in globals():                # optional layout checker
        globals()["check"](fig, name)
    plt.close(fig)


def run(tutorial, setup=None, verify=True, code=None):
    """Run a tutorial's own code and return its variables. Fails if the printed output is not the one on the site."""
    item = json.loads((CACHE / "code.json").read_text())[tutorial]
    source = code or item["code"]           # read the data files of this repository from disk
    source = source.replace("https://raw.githubusercontent.com/jhonnatan2178/rcafe/main", str(HERE.parents[1]))
    names, printed = dict(setup or {}), io.StringIO()
    with contextlib.redirect_stdout(printed), plt.rc_context({"figure.constrained_layout.use": False}):
        exec(compile(source, tutorial, "exec"), names)
    names["_printed"] = printed.getvalue()
    clean = lambda s: [l.rstrip() for l in s.strip().splitlines()]
    if verify and clean(names["_printed"]) != clean(item["output"]):
        raise SystemExit(f"{tutorial}: output differs from the site\n{names['_printed']}")
    return names


def ne(layer):
    """A Natural Earth layer (public domain), downloaded once."""
    import geopandas as gpd
    folder = pathlib.Path(os.environ.get("NATURAL_EARTH", CACHE)); path = folder / f"{layer}.geojson"
    if not path.exists():
        urllib.request.urlretrieve(f"https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/{layer}.geojson", path)
    return gpd.read_file(path)


def base_map(ax, box, scale="50m", borders=True):
    """Land, sea and borders inside box = (west, south, east, north), with labelled degrees."""
    w, s, e, n = box
    pad = 3
    clip = lambda g: g.cx[w - pad:e + pad, s - pad:n + pad]
    ax.set_facecolor(SEA)
    clip(ne(f"ne_{scale}_admin_0_countries")).plot(ax=ax, color=LAND, edgecolor="#9AA5A0" if borders else "none", linewidth=0.7)
    ax.set(xlim=(w, e), ylim=(s, n), aspect=1 / np.cos(np.radians((s + n) / 2)))
    from matplotlib.ticker import MaxNLocator
    ax.xaxis.set_major_locator(MaxNLocator(5)); ax.yaxis.set_major_locator(MaxNLocator(5))
    lab = lambda pos, neg: lambda v, _: f"{abs(round(v, 2)):g}°{pos if v > 0 else neg if v < 0 else ''}"
    ax.xaxis.set_major_formatter(lab("E", "W")); ax.yaxis.set_major_formatter(lab("N", "S"))
    ax.set(xlabel="", ylabel="")
    for sp in ax.spines.values(): sp.set_visible(True)
    ax.grid(color="white", linewidth=0.6, alpha=0.7); ax.set_axisbelow(False)


def halo(text, width=3):
    import matplotlib.patheffects as pe
    text.set_path_effects([pe.withStroke(linewidth=width, foreground="white")]); return text


def place(ax, lon, lat, name, dx=7, dy=0, ha="left", color=RED, marker="o"):
    ax.plot(lon, lat, marker, color=color, ms=7, mec="white", mew=1, zorder=6)
    halo(ax.annotate(name, (lon, lat), (dx, dy), textcoords="offset points", ha=ha, va="center", zorder=7, fontsize=11))
