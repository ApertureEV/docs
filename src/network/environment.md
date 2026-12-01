# Environment per service

All secrets live in one `.env` file next to `docker-compose.yml`. Compose reads it automatically.

> [!WARNING]
> `.env` holds every key for your stack. Keep it `chmod 600`, never commit it, and back it up encrypted
> (see [Backups](../getting-started/backups.md)).

## The `.env` file

```sh
# TeslaMate (you already have these, maybe under other names)
TM_ENCRYPTION_KEY=<TESLAMATE_ENCRYPTION_KEY>
TM_DB_PASS=<TESLAMATE_DB_PASSWORD>

# Aperture
APERTURE_DB_PASS=<APERTURE_DB_PASSWORD>        # openssl rand -hex 24
TS_AUTHKEY=<TS_AUTHKEY>                        # Tailscale admin → Settings → Keys

# ntfy (an access token for the user Aperture posts as)
APERTURE_NOTIFY_TOKEN=<NTFY_ACCESS_TOKEN>

# TeslaMateApi (only if you use car commands)
TESLAMATEAPI_TOKEN=<RANDOM_64_HEX_CHARS>       # openssl rand -hex 32
```

Generate random values with `openssl rand -hex 32`. Lock the file down:

```sh
chmod 600 .env
```

## teslamate

Unchanged from TeslaMate's docs.

| Variable | Value |
|---|---|
| `ENCRYPTION_KEY` | `${TM_ENCRYPTION_KEY}`. Encrypts the Tesla tokens in the database |
| `DATABASE_USER` / `DATABASE_PASS` / `DATABASE_NAME` / `DATABASE_HOST` | The TeslaMate owner role, `database` |
| `MQTT_HOST` | `mosquitto` |

## database

| Variable | Value |
|---|---|
| `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` | `teslamate`, `${TM_DB_PASS}`, `teslamate` |

## mosquitto

No variables. If you turn on MQTT authentication, give Aperture its own user and set `MQTT_USERNAME` and
`MQTT_PASSWORD` on the `aperture` service.

## aperture

The variables this stack uses. The full list is in [Environment variables](../reference/env.md).

| Variable | Value | Notes |
|---|---|---|
| `DATABASE_HOST` / `DATABASE_NAME` | `database` / `teslamate` | |
| `DATABASE_USER` / `DATABASE_PASS` | `aperture` / `${APERTURE_DB_PASS}` | The least-privilege role |
| `MQTT_HOST` | `mosquitto` | |
| `APERTURE_BIND` | `127.0.0.1:8080` | Loopback, inside the sidecar's namespace |
| `APERTURE_AUTH` | `tailscale` | See [Remote access](../access/index.md) for the others |
| `APERTURE_ALLOWED_USERS` | `you@example.com` | Comma-separated. Second check on top of tailnet ACLs |
| `APERTURE_EGRESS_PROXY` | `http://egress-proxy:3128` | External calls go only through this proxy. *Next release* |
| `APERTURE_NOTIFY_URL` | `http://ntfy/<RANDOM_TOPIC>` | Private addresses only. *Next release* |
| `APERTURE_NOTIFY_TOKEN` | `${APERTURE_NOTIFY_TOKEN}` | Sent as a bearer token to ntfy. *Next release* |
| `APERTURE_CAR_CONTROL` | unset (off) | See [TeslaMateApi and the kill switch](teslamateapi.md). *Next release* |

## aperture-ts and ntfy-ts

| Variable | Value |
|---|---|
| `TS_AUTHKEY` | `${TS_AUTHKEY}`. A reusable key lets both sidecars join; one-off keys work too |
| `TS_STATE_DIR` | `/var/lib/tailscale` (on a named volume, so the node survives restarts) |
| `TS_SERVE_CONFIG` | `/config/serve.json` |
| `TS_USERSPACE` | `false` (uses `/dev/net/tun`) |

## ntfy

| Variable | Value | Notes |
|---|---|---|
| `NTFY_BASE_URL` | `https://ntfy.your-tailnet.ts.net` | The URL your phone uses |
| `NTFY_LISTEN_HTTP` | `:80` | Aperture posts to `http://ntfy:80` on `backend` |
| `NTFY_AUTH_FILE` | `/var/lib/ntfy/user.db` | Turns on access control |
| `NTFY_AUTH_DEFAULT_ACCESS` | `deny-all` | Nobody can read or write without a login |
| `NTFY_CACHE_FILE` | `/var/lib/ntfy/cache.db` | Keeps messages for phones that were offline |
| `NTFY_BEHIND_PROXY` | `true` | It sits behind `tailscale serve` |

Create the users and the token once ntfy is running. See [Notifications](../features/notifications.md).

## teslamateapi

| Variable | Value | Notes |
|---|---|---|
| `DATABASE_*` | TeslaMate's owner role | TeslaMateApi needs the `tokens` table |
| `ENCRYPTION_KEY` | `${TM_ENCRYPTION_KEY}` | Same key as TeslaMate, to decrypt the Tesla token |
| `MQTT_HOST` | `mosquitto` | |
| `TZ` | e.g. `America/Los_Angeles` | |
| `API_TOKEN` | `${TESLAMATEAPI_TOKEN}` | Aperture sends it as `Authorization: Bearer` |
| `ENABLE_COMMANDS` | `true` only if you want commands | |
| `COMMANDS_*` | one switch per command group | See [the allowlist](teslamateapi.md#1-teslamateapis-own-allowlist) |

> [!CAUTION]
> TeslaMateApi holds TeslaMate's `ENCRYPTION_KEY`, so it can use your Tesla token. Never publish its port, keep it on
> `backend`, and always set `API_TOKEN`.

## egress-proxy

No variables. Its whole policy is `squid.conf`.
