# Prerequisites

You need a working TeslaMate install and about ten minutes.

## Checklist

- [ ] **TeslaMate** running with Docker Compose (the official `docker-compose.yml` layout, with services named
  `teslamate`, `database` and `mosquitto`).
- [ ] **Docker Engine 24+** with the Compose plugin (`docker compose version`).
- [ ] **Git**, to clone Aperture.
- [ ] Shell access to the machine that runs TeslaMate.
- [ ] **One way in** from your devices. Pick one now, you will set it up in step 5 of
  [Initial setup](setup.md):
  - a [Tailscale](https://tailscale.com) account (the default and most private option), or
  - a [Pangolin](https://github.com/fosrl/pangolin) server, or
  - a Cloudflare account with a domain and Zero Trust (free plan is fine).

  Not sure? See [Choose your path](../access/index.md).

## Resources

Aperture is small. Expect about 20 MB of disk for the image and 20–60 MB of RAM at runtime. Building the image
yourself needs more: about 2 GB of RAM and a few minutes of CPU for the Rust and Node build stages.

## Optional extras

| Extra | What it adds | Where |
|---|---|---|
| A PMTiles map extract | Street basemap under routes and the heat map | [Offline maps](../features/drives-heatmap.md#offline-maps) |
| A DCFC Tracker Pro key | Prices for uncosted DC fast-charging sessions | [DCFC Tracker](../features/dcfc.md) |
| ntfy | Push notifications | [Notifications](../features/notifications.md) |
| TeslaMateApi | Car commands | [Car commands](../features/car-commands.md) |
