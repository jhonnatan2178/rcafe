# Tutorial figures

These scripts draw the images in `public/images/tutorials/figures`. They run the code of each tutorial and stop if a series tutorial prints something different from the output shown on the site.

Needs Python with `matplotlib geopandas rasterio statsmodels scikit-learn`. Run from the project root:

1. Export the tutorials' code: run the command at the top of `extract.ts`.
2. `python scripts/figures/series.py` draws the results of the three series. Add tutorial ids to draw only some.
3. `python scripts/figures/basics.py` draws the maps, the other tutorials and the agriculture course. The two SQL figures need step 4 first.
4. `sh scripts/figures/postgis.sh` runs the SQL queries (PostgreSQL and PostGIS), and `pyqgis_map.py` draws the QGIS map (QGIS).

5. `MAPOCHO=path/to/mapocho-2026 python scripts/figures/mapocho.py` draws the case file, from a clone of `github.com/gaolivaresm/mapocho-2026`.

The flood, wildfire, water quality and capstone figures use simulated scenes. The Córdoba and Sinú images come unchanged from the saved outputs of the notebooks.

To replace an image, save the new one as `.webp` under the same name. If its size changes, update `width` and `height` in `components/tutorialImages.ts`, which also holds the captions. Images of the agriculture course are in `agriculture/index.html`.
