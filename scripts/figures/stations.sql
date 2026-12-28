-- Simulated monitoring network for the SQL and PyQGIS tutorials: 9 stations along the lower Magdalena River
-- (positions follow the Natural Earth river line, loaded in table river) and one reading a month.
SELECT setseed(0.42);
CREATE TABLE stations AS
SELECT i AS station_id, 'M' || lpad(i::text, 2, '0') AS name, 'Caribbean' AS region, true AS active,
       ST_LineInterpolatePoint(line, (i - 0.5) / 9) AS geom
FROM river, generate_series(1, 9) i;
CREATE TABLE samples AS
SELECT row_number() OVER () AS sample_id, station_id, d::date AS sample_date,
       round((62 + 7*station_id + 34*cos(2*pi()*(extract(doy FROM d) - 320)/365) + 52*(random() - 0.5) + 30*(random() - 0.5))::numeric, 1) AS tss_mgl
FROM stations, generate_series(DATE '2025-01-15', DATE '2026-06-15', INTERVAL '1 month') d;
