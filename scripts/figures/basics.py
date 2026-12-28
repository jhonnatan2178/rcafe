"""Maps and code outputs for the stand-alone tutorials, the agriculture course, and the maps of the series tutorials.

Where a tutorial needs satellite files, its own code runs here on a simulated scene, and the figure says so.
"""
import sys, tempfile
from common import *
from matplotlib.colors import BoundaryNorm, ListedColormap
from matplotlib.patches import Patch, Rectangle
ROOT = HERE.parents[1]
F = {}
fig_ = lambda f: F.setdefault(f.__name__.replace("_", "-"), f)
def axes(h, *a, **k): return plt.subplots(*a, figsize=(k.pop("w", W), h), **k)
def bare(*ax):
    for a in ax: a.set(xticks=[], yticks=[]); [s.set_visible(False) for s in a.spines.values()]
def notebook(name): return json.loads((ROOT / f"notebooks/{name}.ipynb").read_text())["cells"]
def cells(name): return "\n".join(l for c in notebook(name) if c["cell_type"] == "code" for l in "".join(c["source"]).splitlines() if not l.startswith("!"))

@contextlib.contextmanager
def scene(files):
    """Write simulated bands as GeoTIFFs in a temporary folder, as the tutorial's code expects them."""
    import rasterio
    from rasterio.transform import from_origin
    old = os.getcwd()
    with tempfile.TemporaryDirectory() as d:
        os.chdir(d)
        try:
            for f, (z, west, north, size, crs) in files.items():
                with rasterio.open(f, "w", driver="GTiff", height=z.shape[0], width=z.shape[1], count=1, dtype=z.dtype, crs=crs, transform=from_origin(west, north, size, size)) as dst: dst.write(z, 1)
            yield
        finally: os.chdir(old)

def noise(n, power, r):
    """Random field with the texture of natural terrain, scaled to 0-1."""
    f = np.hypot(np.fft.fftfreq(n)[:, None], np.fft.rfftfreq(n)[None]); f[0, 0] = 1
    z = np.fft.irfft2(np.fft.rfft2(r.normal(size=(n, n))) / f**power, s=(n, n)); return (z - z.min()) / np.ptp(z)
def blur(z, s):
    from scipy.ndimage import gaussian_filter
    return gaussian_filter(z, s)

# ── Basic tutorials ─────────────────────────────────────────────────────────
@fig_
def gis_foundations(id):
    c = ne("ne_110m_admin_0_countries"); fig, ax = axes(3.9); ax.set_facecolor(SEA); c.plot(ax=ax, column="CONTINENT", cmap="Set2", edgecolor="white", linewidth=.4); ax.set(xlim=(-180, 180), ylim=(-90, 90), aspect="equal"); bare(ax); return fig

@fig_
def crs_explained(id):
    c = ne("ne_110m_admin_0_countries"); africa = c.CONTINENT == "Africa"; green = c.NAME == "Greenland"; fig, ax = axes(3.5, 1, 2, width_ratios=[1, 1.5])
    for a, epsg, t in ((ax[0], 3857, "Web Mercator (EPSG:3857)"), (ax[1], 8857, "Equal area (EPSG:8857)")):
        g = c.cx[-180:180, -80:84].to_crs(epsg); g = g[g.NAME != "Antarctica"]; A = g.area/1e12
        g.plot(ax=a, color=LIGHT, edgecolor="white", linewidth=.3)
        for m, col, n, xy in ((green, RED, "Greenland", (-40, 74)), (africa, SKY, "Africa", (20, 5))):
            s = g[m.reindex(g.index)]; s.plot(ax=a, color=col); km = A[s.index].sum()
            b = s.total_bounds; halo(a.annotate(f"{n}\n{km:.1f}M km²", ((b[0]+b[2])/2, b[1]), (-26 if n == "Greenland" else 0, 8 if n == "Greenland" and epsg == 3857 else -3), textcoords="offset points", ha="center", va="top", fontsize=10.5, color=col, weight="semibold"))
        a.set_title(t); a.set_aspect("equal"); a.margins(0); a.set(xlabel="", ylabel=""); bare(a)
    return fig

@fig_
def crs_explained_map(id):
    import geopandas as gpd; from shapely.geometry import Point
    P = {"Bogotá": (-74.0, 4.7), "Medellín": (-75.6, 6.2)}; m = gpd.GeoSeries([Point(p) for p in P.values()], crs=4326).to_crs(32618); km = m.iloc[0].distance(m.iloc[1])/1000
    fig, ax = axes(5.4, w=5.6); base_map(ax, (-82, -4.6, -66, 13)); c = ne("ne_50m_admin_0_countries"); c[c.NAME == "Colombia"].plot(ax=ax, color="#CFE3D4", edgecolor=TEAL, linewidth=1)
    for x, z in ((-78, None), (-72, None)): ax.axvline(x, color=AMBER, lw=1.6, ls="--")
    for x, t in ((-80, "UTM 17N"), (-75, "UTM 18N"), (-69, "UTM 19N")): halo(ax.text(x, 12.3, t, ha="center", color=AMBER, weight="semibold"))
    (x1, y1), (x2, y2) = P.values(); ax.plot([x1, x2], [y1, y2], color=RED, lw=2); place(ax, x1, y1, "Bogotá"); place(ax, x2, y2, "Medellín", -8, 4, "right"); halo(ax.text(-74.5, 6.0, f"{km:.0f} km", color=RED, weight="semibold")); return fig

@fig_
def first_spatial_analysis(id):
    code = json.loads((CACHE / "code.json").read_text())[id]["code"]
    v = {}
    with scene({}): v = run(id, verify=False, code=code)
    s = v["south_america"]; fig, ax = axes(5.6, w=5.2)
    s.plot(ax=ax, column="density", cmap="YlGn", edgecolor=INK, linewidth=.5, legend=True, legend_kwds={"label": "People per km²", "shrink": .7}); ax.set_aspect("equal"); bare(ax)
    for n in ("Colombia", "Ecuador", "Bolivia", "Brazil"): r = s[s.NAME == n].iloc[0]; p = r.geometry.representative_point(); halo(ax.text(p.x, p.y, f"{n}\n{r.density:.0f}", ha="center", va="center", fontsize=10.5))
    return fig

# ── Flood, fire and water: the tutorials' code on simulated scenes ──────────
def flood_run():
    r = np.random.default_rng(5); n = 600; y, x = np.mgrid[0:n, 0:n]/n
    river = .5 + .10*np.sin(7*y) + .035*np.sin(19*y + 1); d = np.abs(x - river); hills = noise(n, 1.9, r)
    dem = 12 + 3*(1 - y) + 900*np.clip(d - .055, 0, None)**1.35*(.35 + 1.5*hills) + 16*noise(n, 1.4, r); water = blur(((dem - 3*(1 - y)) < 21.6 + 2*noise(n, 1.2, r)).astype(float), 1.5) > .5
    gy, gx = np.gradient(dem, 30); land = -10.5 + 3*(noise(n, 1.1, r) - .5) + 9*np.clip(-gx, -.45, .45); land[(gx > .30)] = -21; land[(np.hypot(x - .80, y - .62) < .028)] = -19.5   # radar shadow, a smooth dry field
    town = (np.hypot(x - .34, y - .30) < .045); land[town] = -3 + r.normal(0, 2, town.sum()); db = np.where(water & ~town, -21.5, land)
    sar = 10*np.log10(10**(db/10)*r.gamma(5, 1/5, (n, n))); k = (-75.95, 8.95, 30/111000, "EPSG:4326")
    with scene({"sentinel1_vv_db.tif": (sar.astype("float32"), *k), "srtm_30m.tif": (dem.astype("float32"), *k)}): v = run("python-flood-risk", verify=False, code=cells("flood-risk-sar-dem"))
    plt.close("all"); print(v["_printed"]); return v
_flood = []
def flood_vars(): _flood or _flood.append(flood_run()); return _flood[0]

@fig_
def python_flood_risk_histogram(id):
    v = flood_vars(); fig, ax = axes(3.2); z = v["sar_filtered"].ravel(); b = np.linspace(-26, 0, 131); ax.hist(z[z < -17], b, color=SKY, label="Counted as water"); ax.hist(z[z >= -17], b, color="#94A3B8", label="Counted as land"); ax.axvline(-17, color=RED, lw=2, ls="--"); ax.set_ylim(0, ax.get_ylim()[1]*1.12); ax.text(-16.7, ax.get_ylim()[1]*.94, "Threshold: −17 dB", color=RED)
    ax.set(xlabel="VV backscatter, dB (simulated scene)", ylabel="Pixels"); ax.legend(loc="center right"); return fig

@fig_
def python_flood_risk(id):
    v = flood_vars(); fig, ax = axes(7.4, 2, 2); a = ax.ravel()
    for q, z, k, t in ((a[0], v["sar_filtered"], dict(cmap="gray", vmin=-25, vmax=0), "Radar backscatter, dB"), (a[1], v["dem"], dict(cmap="terrain", vmin=-60), "Elevation, m"), (a[2], v["slope_deg"], dict(cmap="magma_r", vmax=30), "Slope, degrees")): im = q.imshow(z, **k); q.set_title(t); fig.colorbar(im, ax=q, fraction=.046, pad=.03)
    dry = v["water_sar"] & ~v["flood_clean"]; m = np.where(v["flood_clean"], 2, np.where(dry, 1, 0)); c = ["#EEF2F6", "#F59E0B", "#1D4ED8"]; a[3].imshow(m, cmap=ListedColormap(c), interpolation="nearest"); a[3].set_title(f"Flood extent: {v['flood_area_km2']:.0f} km²")
    a[3].legend(handles=[Patch(color=c[2], label="Flood"), Patch(color=c[1], label="Dark, but removed")], loc="upper center", bbox_to_anchor=(.5, 0), ncols=2, columnspacing=1, handlelength=1); bare(*a); return fig

def fire_run():
    r = np.random.default_rng(9); n = 700; y, x = np.mgrid[0:n, 0:n]/n; veg = noise(n, 1.5, r); fields = noise(n, 2.1, r) > .62
    nir = .30 + .14*veg; swir = .16 - .07*veg; nir[fields] = .27; swir[fields] = .22
    shape = 1.15 - np.hypot((x - .52)/.34, (y - .5)/.27) + 1.5*(noise(n, 1.8, r) - .5); burn = np.clip(shape*2.2, 0, 1)*(~fields*.75 + .25)*(.65 + .5*noise(n, 1.3, r)); burn = np.clip(blur(burn, 1), 0, 1)
    e = lambda: r.normal(0, .006, (n, n)); post = (nir*(1 - .68*burn) + e(), swir + burn*(.29 - swir) + e()); pre = (nir + e(), swir + e())
    cloud = noise(n, 2.0, r); cloud = (cloud > np.quantile(cloud, .955)); scl = lambda c: np.where(c, 9, np.where(fields, 5, 4)).astype("uint8"); dn = lambda z, c=None: (np.where(c, .7, z)*10000 + 1000).astype("uint16") if c is not None else (z*10000 + 1000).astype("uint16")
    k = (700000., 4400000., 10., "EPSG:32629"); files = {"pre_fire_B08.tif": dn(pre[0]), "pre_fire_B12_10m.tif": dn(pre[1]), "post_fire_B08.tif": dn(post[0], cloud), "post_fire_B12_10m.tif": dn(post[1], cloud), "pre_fire_SCL.tif": scl(np.zeros((n, n), bool)), "post_fire_SCL.tif": scl(cloud)}
    with scene({f: (z, *k) for f, z in files.items()}): v = run("r-wildfire-nbr", verify=False, code=cells("wildfire-nbr"))
    plt.close("all"); print(v["_printed"]); return v
_fire = []
def fire_vars(): _fire or _fire.append(fire_run()); return _fire[0]

@fig_
def r_wildfire_nbr_change(id):
    v = fire_vars(); fig, ax = axes(4.4, 1, 2); g = matplotlib.colormaps["RdYlGn"].copy(); g.set_bad("#94A3B8")
    for a, z, t in ((ax[0], v["nbr_pre"], "Before the fire"), (ax[1], v["nbr_post"], "After the fire")): im = a.imshow(z, cmap=g, vmin=-.6, vmax=.8); a.set_title(t)
    cb = fig.colorbar(im, ax=ax, orientation="horizontal", aspect=40, shrink=.7, pad=.03, label="NBR (grey: masked cloud)"); bare(*ax); return fig

@fig_
def r_wildfire_nbr(id):
    v = fire_vars(); s = v["severity"]; fig, ax = axes(4.5); c = ["#94A3B8", "#15803D", "#D9E8C4", "#FDE047", "#F97316", "#DC2626", "#7F1D1D"]; n = ["Masked cloud", "Regrowth", "Unburned", "Low", "Moderate-low", "Moderate-high", "High"]
    ax.imshow(s, cmap=ListedColormap(c), vmin=-.5, vmax=6.5, interpolation="nearest"); km = [(s == k).sum()/1e4 for k in range(7)]
    ax.legend(handles=[Patch(color=c[k], label=f"{n[k]}, {km[k]:.1f} km²") for k in (6, 5, 4, 3, 2, 0)], loc="center left", bbox_to_anchor=(1.02, .5), title=f"Burned: {v['burned_area_km2']:.1f} km²", alignment="left", labelspacing=.8)
    ax.plot([40, 140], [665, 665], color=INK, lw=4); halo(ax.text(90, 652, "1 km", ha="center")); bare(ax); return fig

@fig_
def water_quality(id):
    r = np.random.default_rng(21); n = 600; y, x = np.mgrid[0:n, 0:n]/n; coast = .20 + .05*np.sin(5*y + .5) + .10*(noise(n, 2.2, r) - .5); land = x < coast
    bar = (np.abs(x - (.62 + .04*np.sin(4*y))) < .016 + .012*(noise(n, 2, r) - .5)) & (np.abs(y - .32) > .035) & (np.abs(y - .74) > .03); isl = (np.hypot((x - .43)/1.3, y - .55) < .035 + .04*(noise(n, 2, r) - .5)); land |= bar | isl; lag = x < .62 + .04*np.sin(4*y)
    plume = np.exp(-((y - .82 - .10*np.clip(x - .2, 0, 1))/(.03 + .16*np.clip(x - .15, 0, 1)))**2)*np.exp(-np.clip(x - .2, 0, 1)/.24); sed = np.where(lag, .022, .010) + .055*plume + .010*(noise(n, 1.7, r) - .5); sed = blur(sed, 4)
    bloom = np.where(lag, 1.0, .25)*np.clip(noise(n, 1.9, r)*2.1 - .75, 0, 1); bloom = blur(bloom, 5)
    e = lambda: r.normal(0, .0006, (n, n)); red = np.clip(sed, .006, None) + e(); W_ = {"B02": .030 + .25*sed - .008*bloom + e(), "B03": .032 + .75*sed + e(), "B04": red, "B08": .003 + .10*sed + e()}; B5 = red*(.70 + .42*bloom)
    L = dict(B02=.05, B03=.08, B04=.07, B08=.32); tex = .8 + .4*noise(n, 1.2, r); k = (285000., 5015000.); f = {b + "_10m.tif": ((np.where(land, L[b]*tex, z)*10000 + 1000).astype("uint16"), *k, 10., "EPSG:32633") for b, z in W_.items()}
    f["B05_20m.tif"] = ((np.where(land, .13*tex, B5)*10000 + 1000).astype("uint16")[::2, ::2], *k, 20., "EPSG:32633"); f["SCL_20m.tif"] = (np.where(land, 4, 6).astype("uint8")[::2, ::2], *k, 20., "EPSG:32633")
    with scene(f): v = run(id, verify=False)
    print(v["_printed"]); fig, ax = axes(7.4, 2, 2); a = ax.ravel()
    for q, z, c, lim, t in ((a[0], v["ndwi"], "BrBG", (-.8, .8), "NDWI: water is above 0.1"), (a[1], v["chla_ugL"], "viridis", None, "Chlorophyll-a, µg/L"), (a[2], v["tsm_mgL"], "YlOrBr", None, "Suspended matter, mg/L"), (a[3], v["cdom"], "cividis", None, "CDOM index")):
        cm = matplotlib.colormaps[c].copy(); cm.set_bad("#CBD5E1"); lo, hi = lim or np.nanpercentile(z, [1, 99]); im = q.imshow(z, cmap=cm, vmin=lo, vmax=hi); q.set_title(t); fig.colorbar(im, ax=q, fraction=.046, pad=.03)
    bare(*a); return fig

@fig_
def water_quality_map(id):
    fig, ax = axes(4.6, w=6.6); base_map(ax, (11.2, 44.1, 14.2, 46.0), "10m"); rv = ne("ne_10m_rivers_lake_centerlines"); rv.cx[11:14.4, 44:46.2].plot(ax=ax, color="#5B9BC8", linewidth=1.3)
    place(ax, 12.33, 45.44, "Venice", 9, 5); place(ax, 12.28, 45.22, "Chioggia", 9, 0); halo(ax.text(11.75, 44.97, "Po", color=SKY, style="italic")); halo(ax.text(13.25, 44.75, "Northern\nAdriatic Sea", ha="center", color=SKY, style="italic", fontsize=13)); return fig

# ── Maps ────────────────────────────────────────────────────────────────────
@fig_
def cordoba_gee_map(id):
    fig, ax = axes(5.8, w=5.4); base_map(ax, (-77.2, 7.1, -74.4, 9.9), "10m"); d = ne("ne_10m_admin_1_states_provinces"); d = d[d.admin == "Colombia"]; d.boundary.plot(ax=ax, color="#B8C0BC", linewidth=.6); d[d.name == "Córdoba"].plot(ax=ax, color="#BFDBFE", edgecolor="#1D4ED8", linewidth=1.4)
    rv = ne("ne_10m_rivers_lake_centerlines").cx[-77.2:-74.4, 7:10]; rv.plot(ax=ax, color="#5B9BC8", linewidth=1.3)
    ax.add_patch(Rectangle((-76.2, 7.8), 1.2, 1.5, fill=False, ec=RED, lw=1.8, ls="--")); halo(ax.text(-74.97, 7.86, "Box used in\nthe code", color=RED, fontsize=11))
    place(ax, -75.88, 8.75, "Montería"); place(ax, -75.81, 9.24, "Lorica"); place(ax, -75.14, 8.31, "Ayapel", 7, 0); halo(ax.text(-75.55, 8.10, "CÓRDOBA", color="#1D4ED8", weight="semibold", ha="center")); halo(ax.text(-76.75, 9.5, "Caribbean Sea", color=SKY, style="italic", ha="center")); return fig

def pacific(ax, regions):
    ax.set_facecolor(SEA); import geopandas as gpd; from shapely.affinity import translate
    g = ne("ne_110m_land"); 
    for dx in (0, 360): g.set_geometry(g.geometry.apply(lambda q: translate(q, dx))).plot(ax=ax, color=LAND, edgecolor="#9AA5A0", linewidth=.6)
    ax.set(xlim=(140, 295), ylim=(-33, 33), aspect="equal", xlabel="", ylabel=""); ax.axhline(0, color="white", lw=1); ax.set_xticks([150, 180, 210, 240, 270], ["150°E", "180°", "150°W", "120°W", "90°W"]); ax.set_yticks([-20, 0, 20], ["20°S", "0°", "20°N"]); [s.set_visible(True) for s in ax.spines.values()]
    for (w, e, s, n, c, t, dy) in regions: ax.add_patch(Rectangle((w, s), e - w, n - s, fc=c, ec=c, alpha=.35, lw=0)); ax.add_patch(Rectangle((w, s), e - w, n - s, fill=False, ec=c, lw=2)); halo(ax.text((w + e)/2, (n + 2) if dy > 0 else s - 2, t, color=c, weight="semibold", ha="center", va="bottom" if dy > 0 else "top"))
    ax.plot(285.9, 4.7, "o", color=INK, ms=6, mec="white"); halo(ax.text(283.5, 7.2, "Bogotá", ha="right"))
N12 = (270, 280, -10, 0, RED, "Niño 1+2", -1)
@fig_
def nino_ocean_map(id): fig, ax = axes(3.7); pacific(ax, [(190, 240, -5, 5, SKY, "Niño 3.4: the official region", 1), N12]); return fig
@fig_
def ts_memory_map(id): fig, ax = axes(3.7); pacific(ax, [N12]); return fig

@fig_
def ts_decomposition_map(id): fig, ax = axes(4.0, w=6.6); base_map(ax, (-162, 17.8, -153, 23.2), "10m"); place(ax, -155.58, 19.54, "Mauna Loa Observatory", -9, -2, "right"); place(ax, -157.86, 21.31, "Honolulu", 8, 6, color=GREY); halo(ax.text(-159.4, 18.6, "Pacific Ocean", color=SKY, style="italic", ha="center")); return fig

@fig_
def ts_breaks_map(id):
    fig, ax = axes(5.4, w=5.6); base_map(ax, (22, -3.5, 44, 32.5)); rv = ne("ne_50m_rivers_lake_centerlines"); rv[rv.name.fillna("").str.contains("Nile|Bahr|Albert|Atbar|Sobat|Baro")].cx[22:44, -4:33].plot(ax=ax, color=SKY, linewidth=2)
    place(ax, 32.9, 24.09, "Aswan"); place(ax, 31.24, 30.05, "Cairo", color=GREY); place(ax, 32.53, 15.6, "Khartoum", 8, 5, color=GREY); halo(ax.text(26.6, 20.5, "SAHARA", color=GREY, ha="center")); halo(ax.text(37.6, 10.3, "Ethiopian\nhighlands", color=GREY, ha="center")); return fig

@fig_
def ts_capstone_map(id):
    fig, ax = axes(4.5, w=5.8); base_map(ax, (-75.3, 10.3, -73.6, 11.55), "10m"); ne("ne_10m_rivers_lake_centerlines").cx[-75.3:-73.6, 10.2:11.6].plot(ax=ax, color="#5B9BC8", linewidth=1.5)
    place(ax, -74.35, 10.85, "POINT in the script\n74.35°W, 10.85°N", 9, -2); place(ax, -74.80, 10.98, "Barranquilla", -8, -8, "right", GREY); place(ax, -74.20, 11.24, "Santa Marta", 8, 0, color=GREY); halo(ax.text(-74.85, 11.35, "Caribbean Sea", color=SKY, style="italic", ha="center")); return fig

@fig_
def nino_air_map(id):
    fig, ax = axes(5.0, w=6.2); base_map(ax, (-79.5, -1, -65.5, 11)); d = ne("ne_10m_admin_1_states_provinces"); d[(d.admin == "Colombia") & d.name.isin(["Arauca", "Casanare", "Meta", "Vichada"])].plot(ax=ax, color="#F6D9A8", edgecolor=AMBER, linewidth=.8)
    ax.annotate("", (-73.6, 4.75), (-69.2, 5.4), arrowprops=dict(arrowstyle="-|>,head_width=.5,head_length=.9", color=RED, lw=4)); halo(ax.text(-69.3, 6.55, "Orinoco savannas\n(Colombian part)", color=AMBER, weight="semibold", ha="center")); halo(ax.text(-71.2, 4.0, "smoke", color=RED, weight="semibold", ha="center")); place(ax, -74.07, 4.65, "Bogotá", -8, 0, "right", INK); return fig

# ── SQL: results of postgis.sh ──────────────────────────────────────────────
@fig_
def nino_rain_map(id):
    fig, ax = axes(5.6, w=6.6); base_map(ax, (-86, -10.5, -72.5, 6.5)); d = ne("ne_10m_admin_1_states_provinces"); d = d[d.admin == "Ecuador"]
    coast = ["Esmeraldas", "Manabi", "Santa Elena", "Guayas", "Los Rios", "El Oro"]; amazon = ["Sucumbios", "Orellana", "Napo", "Pastaza", "Morona Santiago", "Zamora Chinchipe"]
    import unicodedata; n = d.name.map(lambda q: unicodedata.normalize("NFD", q).encode("ascii", "ignore").decode())
    print(sorted(n)); assert n.isin(coast).sum() == 6 and n.isin(amazon).sum() == 6
    d[n.isin(coast)].plot(ax=ax, color="#93C5FD", edgecolor="white", linewidth=.7); d[n.isin(amazon)].plot(ax=ax, color="#A7D7A9", edgecolor="white", linewidth=.7)
    ax.add_patch(Rectangle((-90, -10), 10, 10, fc=RED, ec="none", alpha=.12)); ax.plot([-86, -80, -80, -86], [0, 0, -10, -10], color=RED, lw=1.8)
    halo(ax.text(-83.2, -5.6, "Niño 1+2\n(continues west)", color=RED, weight="semibold", ha="center")); halo(ax.text(-81.4, .9, "Coast", color="#1D4ED8", weight="semibold", ha="right")); halo(ax.text(-74.9, -2.6, "Amazon", color="#166534", weight="semibold", ha="left"))
    place(ax, -79.9, -2.19, "Guayaquil", -8, -3, "right", INK); place(ax, -78.5, -.2, "Quito", 7, 4, color=INK); place(ax, -74.07, 4.65, "Bogotá", -8, 0, "right", INK); return fig

@fig_
def sql_basics_to_expert(id):
    import pandas as pd; d = pd.read_csv(CACHE / "window.csv", parse_dates=["sample_date"]); d = d[d.station_id == 7]; fig, ax = axes(3.4)
    ax.plot(d.sample_date, d.tss_mgl, "o", color=GREY, ms=6, label="tss_mgl: each row"); ax.plot(d.sample_date, d.rolling_avg_3, color="#1D4ED8", lw=2.8, label="rolling_avg_3: this row and the two before")
    ax.set(ylabel="Suspended solids, mg/L", ylim=(0, d.tss_mgl.max()*1.25)); ax.xaxis.set_major_formatter(matplotlib.dates.DateFormatter("%b %Y")); ax.xaxis.set_major_locator(matplotlib.dates.MonthLocator(interval=3)); ax.grid(axis="y"); ax.legend(loc="lower left"); return fig
@fig_
def sql_basics_to_expert_map(id):
    import geopandas as gpd, pandas as pd; from shapely import wkt; d = pd.read_csv(CACHE / "stations.csv"); near = d.name.isin(pd.read_csv(CACHE / "near.csv").name); g = gpd.GeoDataFrame(d, geometry=gpd.points_from_xy(d.lon, d.lat), crs=4326).to_crs(32618)
    p = gpd.GeoSeries(gpd.points_from_xy([-74.78], [10.96]), crs=4326).to_crs(32618); fig, ax = axes(5.2, w=5.2); ax.set_facecolor(LAND); gpd.GeoSeries([wkt.loads((HERE / "river.wkt").read_text())], crs=4326).to_crs(32618).plot(ax=ax, color="#8DBBD9", linewidth=7, capstyle="round")
    p.buffer(5000).plot(ax=ax, color="#1D4ED8", alpha=.10); p.buffer(5000).boundary.plot(ax=ax, color="#1D4ED8", linewidth=1.6, linestyle="--"); X, Y = p.x[0], p.y[0]; ax.plot(X, Y, "P", color=INK, ms=11, mec="white"); halo(ax.annotate("Query point", (X, Y), (-9, 0), textcoords="offset points", ha="right", va="center"))
    for q, n, k in zip(g.geometry, g.name, near): ax.plot(q.x, q.y, "o" if k else "s", color=RED if k else GREY, ms=9 if k else 7, mec="white"); halo(ax.annotate(n, (q.x, q.y), (10, 0), textcoords="offset points", va="center", weight="semibold" if k else "normal", color=RED if k else INK))
    halo(ax.text(X, Y - 5400, "5 km", color="#1D4ED8", ha="center", va="top", weight="semibold")); ax.set(xlim=(X - 7600, X + 9400), ylim=(Y - 14500, Y + 9300), aspect="equal"); ax.plot([X - 6900, X - 4900], [Y - 13500]*2, color=INK, lw=4); halo(ax.text(X - 5900, Y - 13000, "2 km", ha="center")); bare(ax); return fig

# ── Agriculture course ──────────────────────────────────────────────────────
_ag = {}
def ag():
    if not _ag:
        c = notebook("rs-agriculture-solutions"); src = lambda i: "".join(c[i]["source"])
        exec(src(2), _ag); _ag["src"] = src; _ag["cells"] = c
        for i in (4, 8, 10):
            with contextlib.redirect_stdout(io.StringIO()): exec(src(i), _ag)
        plt.close("all")
    return _ag
@fig_
def agriculture_light(id):
    v = ag(); fig, ax = axes(3.3); L, nd = v["L"], v["nd"]; ax.plot(L, nd(v["n"], v["r"]), color=GREY, lw=2.6, ls="--", label="NDVI"); ax.plot(L, nd(v["n"], v["e"]), color=RED, lw=2.6, label="NDRE"); ax.axvspan(4, 5, color=GRID, zorder=0); ax.text(5.1, .27, "+0.019 NDVI\n+0.027 NDRE"); ax.text(4.5, .08, "LAI 4 to 5", ha="center", color=GREY); ax.set(xlabel="Leaf area index", ylabel="Index value", ylim=(0, 1), xlim=(0, 7)); ax.legend(loc="upper left", ncols=2); return fig
@fig_
def agriculture_optical(id):
    v = ag()
    with contextlib.redirect_stdout(io.StringIO()): exec(v["src"](6), v)
    x = np.arange(3); fig, ax = axes(3.2)
    for k, (z, c, n, h) in enumerate(((v["good"], TEAL, "Offset subtracted (correct)", None), (v["wrong"], "#D6A36B", "Offset forgotten", "///"))):
        ax.bar(x + (k - .5)*.36, z[:3], .34, color=c, label=n, hatch=h, edgecolor="white", lw=0); [ax.text(a + (k - .5)*.36, b + .015, f"{b:.2f}", ha="center") for a, b in zip(x, z[:3])]
    ax.set(xticks=x, xticklabels=["Pixel 1", "Pixel 2", "Pixel 3"], ylabel="NDVI", ylim=(0, 1.12)); ax.legend(loc="upper center", ncols=2); return fig
@fig_
def agriculture_radar(id):
    v = ag(); fig, ax = axes(3.4); b = np.linspace(-32, -6, 105); p = v["power"]
    for k, c, ls in ((1, GREY, ":"), (4, AMBER, "--"), (16, SKY, "-")): z = v["db"](p[:len(p)//k*k].reshape(-1, k).mean(1)); h, _ = np.histogram(z, b, density=True); ax.plot((b[1:] + b[:-1])/2, h, color=c, ls=ls, lw=2.5, label=f"{k} look{'s'*(k > 1)}, spread {z.std():.1f} dB")
    ax.axvline(-15, color=INK, lw=1.2); ax.text(-14.8, .375, "true value, −15 dB"); ax.set(xlabel="Backscatter, dB (simulated field)", ylabel="Share of pixels per dB", ylim=(0, .4)); ax.legend(loc="center left"); return fig
@fig_
def agriculture_time(id):
    v = ag(); fig, ax = axes(3.3); k = ~v["cloudy"]; ax.plot(v["days"], v["full"], color=TEAL, lw=2.6, label="All 18 dates"); ax.plot(v["days"], v["gap"], "--", color=RED, lw=2.4, label="Clear dates only"); ax.plot(v["DATES"][k], v["ndvi"][k], "o", color=INK, ms=6, label="Clear image")
    for d, t in zip(v["season"](v["full"]), ("start", "end")): ax.axvline(d, 0, .84, color=GREY, lw=1, ls=":"); ax.text(d + 2, .12, f"{t}, day {d}", color=GREY) if t == "start" else ax.text(d - 2, .12, f"{t}, day {d}", color=GREY, ha="right")
    ax.set(xlabel="Day of the season", ylabel="NDVI (simulated maize)", ylim=(.05, 1.12)); ax.legend(loc="upper left", ncols=3, columnspacing=1.2); return fig
@fig_
def agriculture_mapping(id):
    import warnings; warnings.filterwarnings("ignore"); v = ag(); o = io.StringIO()
    with contextlib.redirect_stdout(o): exec(v["src"](12), v)
    a = [float(l.split(":")[1]) for l in o.getvalue().splitlines() if ": " in l][:4]; print(o.getvalue()); cm = v["cm"]; fig, ax = axes(3.7, 1, 2, width_ratios=[1, 1.05]); y = np.arange(4); n = ["Optical,\nrandom pixels", "Optical,\nwhole fields", "Radar,\nwhole fields", "Both,\nwhole fields"]
    ax[0].barh(y, np.array(a)*100, color=["#D6A36B", TEAL, TEAL, TEAL], height=.6); [ax[0].text(q*100 + 1.5, i, f"{q:.0%}", va="center") for i, q in enumerate(a)]; ax[0].set(yticks=y, yticklabels=n, xlim=(0, 118), xticks=[0, 50, 100], xlabel="Pixels classified correctly, %"); ax[0].invert_yaxis()
    ax[1].imshow(cm/cm.sum(1, keepdims=True), cmap="BuGn", vmin=0, vmax=1.1); C = [c.capitalize() for c in v["CROPS"]]; ax[1].set(xticks=y, xticklabels=C, yticks=y, yticklabels=C, xlabel="Mapped as", ylabel="Really is"); ax[1].tick_params(length=0); [s.set_visible(False) for s in ax[1].spines.values()]
    for i in range(4):
        for j in range(4): ax[1].text(j, i, cm[i, j], ha="center", va="center", color="white" if cm[i, j] > 900 else INK)
    return fig
@fig_
def agriculture_yield(id):
    v = ag(); code = v["src"](14); 
    with contextlib.redirect_stdout(io.StringIO()): exec(code, v)
    from sklearn.model_selection import KFold, GroupKFold, cross_val_predict; from sklearn.metrics import r2_score; fig, ax = axes(4.0, 1, 2, sharey=True); T = v["t"]; lim = (T.min() - .4, T.max() + .4)
    for a, cv, n, c in ((ax[0], KFold(6, shuffle=True, random_state=0), "Random fields", GREY), (ax[1], GroupKFold(6), "Whole new regions", RED)):
        p = cross_val_predict(v["rf"], v["F"][v["cols"]], T, groups=v["F"].region, cv=cv); a.plot(lim, lim, color=INK, lw=1, ls="--"); a.plot(T, p, "o", color=c, ms=4.5, alpha=.65, mew=0); a.set(title=f"{n}: R² = {r2_score(T, p):.2f}".replace("-", "−"), xlabel="Real yield, t/ha", xlim=lim, ylim=lim, aspect="equal")
    ax[0].set_ylabel("Predicted yield, t/ha"); return fig
@fig_
def agriculture_deep(id):
    v = ag(); import re; t = "".join("".join(o.get("text", [])) for o in v["cells"][16]["outputs"]); R = [(int(a), float(b), float(c)) for a, b, c in re.findall(r"(\d+) fields:\s+CNN ([\d.]+)\s+RF ([\d.]+)", t)]; x = np.arange(3); fig, ax = axes(3.3)
    for k, c, m, n, ls in ((2, GREY, "s", "Random forest", "--"), (1, RED, "D", "Temporal CNN", "-")):
        z = [r[k]*100 for r in R]; ax.plot(x, z, ls, marker=m, color=c, lw=2.5, ms=8, label=n); [ax.annotate(f"{q:.0f}", (i, q), (0, 9 if (q >= max(R[i][1:])*100) else -18), textcoords="offset points", ha="center", color=c, weight="semibold") for i, q in enumerate(z)]
    ax.set(xticks=x, xticklabels=[r[0] for r in R], xlabel="Labelled training fields", ylabel="Accuracy on new fields, %", ylim=(58, 107), xlim=(-.25, 2.25)); ax.legend(loc="lower right"); return fig
@fig_
def agriculture_capstone(id):
    fig, ax = axes(4.6, w=5.4); base_map(ax, (-76.2, 3.0, -73.9, 5.1), "10m"); d = ne("ne_10m_admin_1_states_provinces"); d = d[d.admin == "Colombia"]; d.boundary.plot(ax=ax, color="#B8C0BC", linewidth=.6); d[d.name == "Tolima"].plot(ax=ax, color="#D7EAD3", edgecolor=TEAL, linewidth=1.3); ne("ne_10m_rivers_lake_centerlines").cx[-76.3:-73.8, 2.9:5.2].plot(ax=ax, color="#5B9BC8", linewidth=1.3)
    ax.add_patch(Rectangle((-75.25, 3.95), .4, .4, fc=RED, alpha=.18)); ax.add_patch(Rectangle((-75.25, 3.95), .4, .4, fill=False, ec=RED, lw=2)); halo(ax.text(-74.82, 4.0, "Box in the script", color=RED, weight="semibold")); place(ax, -75.23, 4.44, "Ibagué", -8, 2, "right", INK); place(ax, -75.02, 3.93, "Saldaña", 4, -13, color=INK); place(ax, -74.07, 4.65, "Bogotá", -8, 0, "right", GREY); halo(ax.text(-75.45, 3.45, "TOLIMA", color=TEAL, weight="semibold", ha="center")); return fig

# ── Outputs that Jhon's notebooks already hold: extracted, not redrawn ──────
SAVED = {"vector-vs-raster": {8: "basins", 12: "vector", 20: "overlay", 26: "raster"}, "cordoba-floods-gee": {21: "ndvi", 23: "municipalities", 29: "agreement", 33: "shap"}}
def saved():
    import base64; from PIL import Image
    for nb, want in SAVED.items():
        for i, name in want.items():
            d = next(o["data"]["image/png"] for o in notebook(nb)[i]["outputs"] if "image/png" in o.get("data", {})); im = Image.open(io.BytesIO(base64.b64decode("".join(d)))).convert("RGB")
            im.save(OUT / f"{nb.replace('floods-', '')}-{name}.webp", quality=92, method=6)

if __name__ == "__main__":
    if len(sys.argv) == 1 or "saved" in sys.argv: saved()
    for id, f in F.items():
        if len(sys.argv) > 1 and id not in sys.argv[1:]: continue
        save(f(id), id); print(id)
