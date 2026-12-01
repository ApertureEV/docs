# API overview

Aperture's UI talks to a JSON API under `/api/v1`. You can use it from scripts too.

The complete, authoritative contract is
[`docs/API.md`](https://github.com/Anrew3/Aperture---SelfHosted-TeslaMate-Modern-UI/blob/main/docs/API.md) in the main
repository. This page is a map.

## Conventions

- JSON with `snake_case` keys. Timestamps are ISO-8601 UTC.
- **All units are metric** (km, °C, kWh, kW, Wh/km). The UI converts for display.
- Money is a plain number in your configured currency. Unknown cost is `null`.
- Errors look like `{ "error": { "code": "…", "message": "…" } }`.
- Lists use `?limit=` (default 50, max 500) and an opaque `?cursor=`.
- **Mutating requests** (`POST`, `PUT`, `PATCH`, `DELETE`) must send `X-Aperture: 1`, or they get `403 csrf`.

## Authentication

The API uses the same sign-in as the UI. Over Tailscale, any request from a signed-in tailnet device works:

```sh
curl -s https://aperture.your-tailnet.ts.net/api/v1/cars
```

`GET /api/v1/health` needs no sign-in.

## Endpoint groups

| Group | Endpoints |
|---|---|
| Health and session | `GET /health`, `GET /auth/me`, `POST /auth/login`, `POST /auth/logout` |
| Settings | `GET/PUT /settings`, `GET /map/config` |
| Cars and live state | `GET /cars`, `GET /cars/:id/state`, `GET /cars/:id/summary`, `GET /stream` (Server-Sent Events) |
| Departure planner | `GET/PUT /cars/:id/departure` |
| Drives | `GET /cars/:id/drives`, `GET /cars/:id/drives/stats`, `GET /drives/:id` |
| Charges | `GET /cars/:id/charges`, `GET /cars/:id/charges/stats`, `GET/PATCH /charges/:id` |
| Heat map | `GET /cars/:id/heatmap` |
| Geofences | `GET/POST /geofences`, `PUT/DELETE /geofences/:id`, `POST /geofences/impact`, `POST /geofences/:id/recalculate-costs` |
| DCFC Tracker | `GET/PUT /integrations/dcfc`, `POST /integrations/dcfc/test`, `GET /integrations/dcfc/status`, `POST /integrations/dcfc/sync`, `/charges/:id/price-suggestion[/accept\|/reject\|/undo]` |
| Insights *(next)* | `/insights/settings`, `/cars/:id/insights/{battery,vampire,energy,savings,recap}`, `/cars/:id/trips`, `/trips/:id` |
| Notifications *(next)* | `GET/PUT /integrations/notifications`, `POST /integrations/notifications/test` |
| Car commands *(next)* | `POST /cars/:id/commands/:command`, `GET /commands/log`. Registered only when car control is enabled |
| Ion *(next)* | `/ai/settings`, `/ai/chat` (SSE), `/ai/conversations`, `/ai/proposals[/:id/apply\|dismiss\|undo]`, `/ai/audit`, `/ai/mcp/clients` |
| MCP *(next)* | `/mcp` (Model Context Protocol, Streamable HTTP) |
| Map tiles | `GET /tiles/:name.pmtiles` (HTTP Range) |

## Examples

Health:

```sh
docker compose exec aperture-ts wget -qO- http://127.0.0.1:8080/api/v1/health
```

Last five drives of car 1:

```sh
curl -s 'https://aperture.your-tailnet.ts.net/api/v1/cars/1/drives?limit=5'
```

Set a session's cost (note the CSRF header):

```sh
curl -s -X PATCH https://aperture.your-tailnet.ts.net/api/v1/charges/42 \
  -H 'X-Aperture: 1' -H 'Content-Type: application/json' -d '{"cost": 12.50}'
```

Follow live state:

```sh
curl -sN https://aperture.your-tailnet.ts.net/api/v1/stream
```
