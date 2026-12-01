# What Aperture is

TeslaMate logs everything your car does into PostgreSQL and publishes live state over MQTT. Its built-in UI and
Grafana dashboards are powerful, but they are not made for a quick glance on a phone.

Aperture is a second front end for the same data. It reads TeslaMate's database and MQTT broker directly, so there
is nothing to sync and no Tesla credentials to hand over.

## Features

| Feature | What you get | Status |
|---|---|---|
| [Dashboard](../features/dashboard.md) | Live SoC, range, charging, climate, locks, TPMS, location and software updates | Released |
| [Time to go](../features/dashboard.md#time-to-go) | Charge finish time, departure planner, ETA and arrival SoC while navigating | Released |
| [Drives](../features/drives-heatmap.md) | Efficiency vs temperature and speed, route detail with speed, power and elevation | Released |
| [Energy heat map](../features/drives-heatmap.md#the-energy-heat-map) | H3 hexagons coloured by energy used, for all drives or the ones you pick | Released |
| [Charging costs](../features/charging.md) | Cost per session, location and month, AC vs DC, charger efficiency | Released |
| [Geofence editor](../features/charging.md#geofences) | Draw, resize and price geofences, preview the impact, recalculate past costs | Released |
| [DCFC Tracker](../features/dcfc.md) | Prices for DC fast-charging sessions that have no cost | Released |
| [Insights](../features/insights.md) | Battery health, vampire drain, trips, monthly report, yearly Wrapped, CO₂ savings | Next release |
| [Notifications](../features/notifications.md) | Charge complete, plugged in but not charging, sentry and more, through ntfy | Next release |
| [Car commands](../features/car-commands.md) | Start/stop charging, climate, locks and more, off by default | Next release |
| [Ion](../features/ion.md) | An AI assistant that answers questions and proposes changes you approve | Next release |

## What Aperture is not

- **Not a replacement for TeslaMate.** TeslaMate keeps logging. Aperture only reads its data and edits the same few
  fields TeslaMate's own UI edits (geofences and charge costs).
- **Not a cloud service.** Everything runs on your own machine. There is no account, no telemetry and no CDN.
- **Not a remote control,** unless you explicitly build and enable [car commands](../features/car-commands.md).
