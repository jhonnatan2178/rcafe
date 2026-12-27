#!/bin/sh
# Runs the queries of the SQL tutorial on a temporary PostGIS server, and leaves their results in .cache.
# Needs PostgreSQL with PostGIS on the PATH, for example: conda create -n figs -c conda-forge qgis postgis postgresql
set -e
cd "$(dirname "$0")/.cache"; D=$(mktemp -d); chmod 777 "$D" .
as() { if [ "$(id -u)" = 0 ]; then setpriv --reuid=65534 --regid=65534 --clear-groups env HOME="$D" "$@"; else "$@"; fi; }
as initdb -D "$D/db" -A trust -U me >/dev/null; as pg_ctl -D "$D/db" -o "-k $D -p 5499 -c listen_addresses=''" -l "$D/log" -w start >/dev/null
trap 'as pg_ctl -D "$D/db" -m fast stop >/dev/null; rm -rf "$D"' EXIT
Q="as psql -h $D -p 5499 -U me -v ON_ERROR_STOP=1 -q postgres"
$Q -c "CREATE EXTENSION postgis" -c "CREATE TABLE river AS SELECT ST_GeomFromText('$(cat ../river.wkt)', 4326) AS line"
$Q < ../stations.sql
$Q --csv -c "SELECT name, tss_mgl_mean, ST_X(geom) lon, ST_Y(geom) lat FROM stations JOIN (SELECT station_id, avg(tss_mgl)::float tss_mgl_mean FROM samples GROUP BY 1) m USING (station_id) ORDER BY 1" > stations.csv
# The two queries below are the tutorial's own (window functions, and spatial SQL)
$Q --csv > window.csv <<'S'
SELECT
  station_id,
  sample_date,
  tss_mgl,
  ROW_NUMBER() OVER (PARTITION BY station_id ORDER BY sample_date)         AS visit_num,
  LAG(tss_mgl) OVER (PARTITION BY station_id ORDER BY sample_date)         AS prev_tss,
  AVG(tss_mgl) OVER (PARTITION BY station_id ORDER BY sample_date
                      ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)           AS rolling_avg_3
FROM samples;
S
$Q --csv > near.csv <<'S'
SELECT name
FROM stations
WHERE ST_DWithin(
  geom,
  ST_SetSRID(ST_MakePoint(-74.78, 10.96), 4326)::geography,
  5000
);
S
