"""Runs the PyQGIS tutorial's steps in a real QGIS (no window) and saves the map canvas.

    QT_QPA_PLATFORM=offscreen python scripts/figures/pyqgis_map.py      (Python of a QGIS installation; run postgis.sh first)
"""
import os, pathlib, sys
from qgis.core import *
from qgis.PyQt.QtCore import QSize
from qgis.PyQt.QtGui import QColor, QFont
HERE = pathlib.Path(__file__).parent.resolve(); OUT = HERE.parents[1] / "public/images/tutorials/figures"
QgsApplication.setPrefixPath(sys.prefix, True)
qgs = QgsApplication([], False); qgs.initQgis()
sys.path += [os.path.join(sys.prefix, "share/qgis/python/plugins")]
import processing
from processing.core.Processing import Processing
Processing.initialize()

# 1. Load the stations and inspect them
uri = f"file://{HERE}/.cache/stations.csv?delimiter=,&xField=lon&yField=lat&crs=EPSG:4326&detectTypes=yes"
stations = QgsVectorLayer(uri, "stations", "delimitedtext")
print(stations.isValid(), stations.featureCount(), stations.crs().authid(), stations.fields().names())
# 2. Filter with an expression
high = [f["name"] for f in stations.getFeatures(QgsFeatureRequest().setFilterExpression('"tss_mgL_mean" > 100'))]
print("above 100 mg/L:", high)
# 3. Reproject to metres, then buffer by 500 m
reproj = processing.run("native:reprojectlayer", {"INPUT": stations, "TARGET_CRS": "EPSG:32618", "OUTPUT": "memory:"})["OUTPUT"]
buffered = processing.run("native:buffer", {"INPUT": reproj, "DISTANCE": 500, "SEGMENTS": 24, "OUTPUT": "memory:"})["OUTPUT"]
print("one buffer:", round(next(buffered.getFeatures()).geometry().area()/1e6, 3), "km2")

# 4. Style the layers and draw the canvas
river = QgsVectorLayer("LineString?crs=EPSG:4326", "river", "memory"); f = QgsFeature(); f.setGeometry(QgsGeometry.fromWkt((HERE / "river.wkt").read_text())); river.dataProvider().addFeature(f)
river.setRenderer(QgsSingleSymbolRenderer(QgsLineSymbol.createSimple({"color": "#8DBBD9", "width": "2.6", "capstyle": "round"})))
buffered.setRenderer(QgsSingleSymbolRenderer(QgsFillSymbol.createSimple({"color": "29,78,216,55", "outline_color": "#1D4ED8", "outline_width": "0.35"})))
mark = lambda c: QgsMarkerSymbol.createSimple({"name": "circle", "color": c, "size": "2.6", "outline_color": "white", "outline_width": "0.3"})
reproj.setRenderer(QgsCategorizedSymbolRenderer('"tss_mgl_mean" > 100', [QgsRendererCategory(1, mark("#B91C1C"), "high"), QgsRendererCategory(0, mark("#1D4ED8"), "other")]))
s = QgsPalLayerSettings(); s.fieldName = "name || '  ' || round(\"tss_mgl_mean\")"; s.isExpression = True; s.placement = Qgis.LabelPlacement.OverPoint; s.quadOffset = Qgis.LabelQuadrantPosition.Right; s.xOffset = 7
t = QgsTextFormat(); t.setFont(QFont("Inter")); t.setSize(10); t.setColor(QColor("#1E293B")); b = QgsTextBufferSettings(); b.setEnabled(True); b.setSize(.9); t.setBuffer(b); s.setFormat(t); reproj.setLabeling(QgsVectorLayerSimpleLabeling(s)); reproj.setLabelsEnabled(True)
m = QgsMapSettings(); m.setLayers([reproj, buffered, river]); m.setDestinationCrs(QgsCoordinateReferenceSystem("EPSG:32618")); m.setBackgroundColor(QColor("#EEF0E8")); m.setOutputSize(QSize(1100, 1300)); m.setOutputDpi(200)
e = buffered.extent(); e.grow(900); e.setXMaximum(e.xMaximum() + 5200); e.setXMinimum(e.xMinimum() - 3000); m.setExtent(e)
job = QgsMapRendererParallelJob(m); job.start(); job.waitForFinished(); job.renderedImage().save(str(OUT / "pyqgis-ai.webp"), "WEBP", 92)
print("saved"); qgs.exitQgis()
