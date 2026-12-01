# Architecture

Aperture is one container: a Rust ([axum](https://github.com/tokio-rs/axum)) backend with the React front end
embedded in the binary. The final image is based on distroless, runs as a non-root user with a read-only root file
system, and is about 20 MB.

```text
                       ┌────────────────────── your server ───────────────────────┐
                       │                                                           │
  phone / laptop       │   edge (pick one)          aperture (Rust, axum)          │
 ───── HTTPS ─────────▶│   tailscale serve  ──────▶ 127.0.0.1:8080 or :8080        │
                       │   newt (Pangolin)          ├─ /              React SPA     │
                       │   cloudflared              ├─ /api/v1/*      JSON API      │
                       │                            ├─ /api/v1/stream live (SSE)    │
                       │                            └─ /tiles/*       PMTiles       │
                       │                                 │        │                 │
                       │                                 ▼        ▼                 │
                       │              database:5432 (Postgres)  mosquitto:1883 (MQTT)
                       │                     ▲                        ▲             │
                       │                     └──────── teslamate ─────┘             │
                       └───────────────────────────────────────────────────────────┘
```

## The pieces

| Piece | Role |
|---|---|
| **TeslaMate** | Talks to Tesla, writes to Postgres and publishes live state on MQTT. Unchanged. |
| **Postgres** (`database`) | Aperture reads it with a least-privilege role and keeps its own settings in a separate `aperture` schema. |
| **Mosquitto** (`mosquitto`) | Aperture subscribes to `teslamate/cars/+/#` and streams live state to the browser. |
| **Aperture** | Serves the UI and the API. Never runs DDL on TeslaMate's schema, never touches the `tokens` table. |
| **Edge** | `tailscale serve`, Pangolin's `newt` or `cloudflared`. Terminates the connection from your device. |
| **Optional** | `ntfy` for notifications, `teslamateapi` for car commands, an egress proxy. See [The Docker network](../network/index.md). |

## Inside the backend

- **Live state.** An MQTT client keeps the latest state per car in memory and pushes changes to browsers over
  Server-Sent Events.
- **Statistics.** Drive, charge and heat-map queries run in SQL and Rust. The heat map walks positions as a
  streamed cursor, so memory stays bounded.
- **Maps.** MapLibre GL with an optional regional PMTiles extract served by the backend with HTTP Range. Glyphs and
  sprites are bundled. Without a tiles file, routes, hexes and geofences still draw on a plain background.
- **Strict CSP.** `default-src 'self'`. The browser never talks to any other origin.

## Front end

React 19, TypeScript, Vite, TanStack Router and Query, Tailwind CSS, ECharts, MapLibre and deck.gl. The design
follows the UniFi and Pangolin style: pure white or pure black, hairline borders and a blue accent. Light is the
default theme. On phones you get a bottom tab bar, so it works well as a home-screen web app.
