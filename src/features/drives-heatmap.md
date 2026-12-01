# Drives and the heat map

## Drives

**Drives** lists every trip TeslaMate recorded, newest first, with distance, duration, energy and efficiency. Filter
by date or by geofence.

The **statistics** view groups drives by day, week or month and shows:

- distance, time and energy per period
- efficiency (Wh/km or Wh/mi) over time
- efficiency against outside temperature, and against average speed

Open a drive for the **route detail**: the path on the map, and charts of speed, power and elevation along it.

Units follow TeslaMate's settings (`unit_of_length`, `unit_of_temperature`). The API is always metric and the UI
converts for display.

## The energy heat map

The **Map** page colours the places you drive by how much energy the car used there.

- Each hexagon is an [H3](https://h3geo.org) cell. Choose the resolution, from 6 (about 36 km² per cell) to 11
  (about 2 000 m²).
- Colour shows **energy used** (kWh, with regenerative braking subtracted) or **efficiency** (Wh/km).
- Show all drives, a date range, or only the drives you pick.

How it is computed: Aperture walks each drive's positions in order. Each pair of samples is a segment, with energy =
average power × time and distance from the coordinates. The segment counts towards the hexagon of its midpoint.
Segments with a gap over 60 s or 2 km are skipped as GPS gaps. Accuracy depends on how often TeslaMate sampled the
drive (usually every 1–5 s).

## Offline maps

Aperture never loads map tiles from the internet. For a street basemap, download a regional extract once and put it
on disk. Without one, routes, hexagons and geofences still draw on a plain background.

1. Install the `pmtiles` CLI from the
   [go-pmtiles releases](https://github.com/protomaps/go-pmtiles/releases) (see the
   [Protomaps docs](https://docs.protomaps.com/pmtiles/cli)).
2. Find the latest daily build on [maps.protomaps.com/builds](https://maps.protomaps.com/builds) and note its
   date, for example `20261101`.
3. Extract your region. Use a bounding box of `min_lon,min_lat,max_lon,max_lat`. This example covers the San
   Francisco Bay Area:
   ```sh
   pmtiles extract https://build.protomaps.com/<YYYYMMDD>.pmtiles basemap.pmtiles \
     --bbox=-122.65,37.20,-121.70,38.05 --maxzoom=15
   ```
   Lower `--maxzoom` for smaller files. A metro area at zoom 15 is usually a few hundred MB.
4. Move it into place:
   ```sh
   mv basemap.pmtiles /path/to/teslamate/aperture/tiles/basemap.pmtiles
   ```
5. Reload the map. No restart needed.

> [!TIP]
> The download happens once, from your own machine, when **you** run the command. Aperture itself still makes no
> request to Protomaps.

> [!NOTE]
> The extract is served from `/tiles/basemap.pmtiles` with HTTP Range requests. If you use Cloudflare, don't add a
> "Cache Everything" rule for `/tiles/*`. See [Cloudflare](../access/cloudflare.md#caching-and-streaming).
