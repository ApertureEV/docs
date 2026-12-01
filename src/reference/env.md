# Environment variables

Every variable Aperture reads. Empty values count as unset. Booleans accept `true/false`, `1/0`, `yes/no`, `on/off`.
An invalid value stops Aperture at startup with a message naming the variable.

*Next* marks variables that arrive with the next release.

## Database

| Name | Default | Description | Feature |
|---|---|---|---|
| `DATABASE_URL` | unset | Full `postgres://` URL. Overrides the `DATABASE_*` parts below | Core |
| `DATABASE_HOST` | unset | Postgres host, usually `database` | Core |
| `DATABASE_PORT` | `5432` | Postgres port | Core |
| `DATABASE_NAME` | `teslamate` | Database name | Core |
| `DATABASE_USER` | `teslamate` | Use `aperture`, the [least-privilege role](../getting-started/setup.md#3-create-a-least-privilege-database-role) | Core |
| `DATABASE_PASS` | unset | Password for that role. Secret | Core |

## MQTT

| Name | Default | Description | Feature |
|---|---|---|---|
| `MQTT_HOST` | unset | Broker host, usually `mosquitto`. Without it there are no live updates | Live dashboard |
| `MQTT_PORT` | `1883` | Broker port | Live dashboard |
| `MQTT_USERNAME` | unset | Broker user, if auth is on | Live dashboard |
| `MQTT_PASSWORD` | unset | Broker password. Secret | Live dashboard |
| `MQTT_NAMESPACE` | unset | Same as TeslaMate's `MQTT_NAMESPACE`. Topics become `teslamate/<ns>/cars/…` | Live dashboard |

## Server

| Name | Default | Description | Feature |
|---|---|---|---|
| `APERTURE_BIND` | `127.0.0.1:8080` | Listen address. Loopback for Tailscale; `0.0.0.0:8080` behind Pangolin or Cloudflare | Core |
| `APERTURE_TILES_DIR` | `/data/tiles` | Folder holding `basemap.pmtiles` | Offline maps |
| `APERTURE_STATE_DIR` | `/data/state` | Writable folder for `secrets.env` | Keys in Settings |
| `APERTURE_NO_MIGRATE` | `false` | Don't create the `aperture` schema tables; app settings stay in memory | Core |
| `RUST_LOG` | `info` | Log level, e.g. `debug`, `aperture=debug` | Core |

## Authentication

| Name | Default | Description | Feature |
|---|---|---|---|
| `APERTURE_AUTH` | `tailscale` | `tailscale`, `pangolin`, `cloudflare_access`, `proxy_header`, `password` or `none` | Access |
| `APERTURE_ALLOWED_USERS` | unset | Comma-separated logins or emails allowed in, case-insensitive. Applies to every mode | Access |
| `APERTURE_ALLOW_NON_LOOPBACK` | `false` | Let `tailscale` mode bind a non-loopback address. Only if a trusted proxy is the sole client | Tailscale |
| `APERTURE_TRUSTED_PROXIES` | unset | CIDRs allowed to send identity headers, matched against the TCP peer | Pangolin, `proxy_header` |
| `APERTURE_PROXY_SECRET` | unset | Shared secret header value, ≥ 32 characters. Secret | Pangolin, `proxy_header` |
| `APERTURE_PROXY_SECRET_HEADER` | `X-Aperture-Proxy-Secret` | Header carrying the shared secret | Pangolin, `proxy_header` |
| `APERTURE_PROXY_USER_HEADER` | `Remote-Email,Remote-User` (pangolin) | Identity header(s); first non-empty wins. Required for `proxy_header` | Pangolin, `proxy_header` |
| `APERTURE_CF_TEAM_DOMAIN` | unset | e.g. `your-team.cloudflareaccess.com`. Required for `cloudflare_access` | Cloudflare |
| `APERTURE_CF_AUD` | unset | Access application's AUD tag. Required for `cloudflare_access` | Cloudflare |
| `APERTURE_CF_CERTS_URL` | `https://<team>/cdn-cgi/access/certs` | Override for tests only | Cloudflare |
| `APERTURE_LOGOUT_URL` | `/cdn-cgi/access/logout` in Cloudflare mode, else unset | Where **Sign out** sends you. A path or `https://` URL | Access |
| `APERTURE_PASSWORD_HASH` | unset | argon2id PHC string. In compose, double each `$` as `$$`. Secret | `password` mode |
| `APERTURE_SESSION_SECRET` | unset | ≥ 32 characters, signs the session cookie. Secret | `password` mode |
| `APERTURE_COOKIE_SECURE` | `true` | Set `false` only for plain-HTTP local testing | `password` mode |

## Features

| Name | Default | Description | Feature |
|---|---|---|---|
| `APERTURE_DCFC_API_KEY` | unset | DCFC Tracker key (`dcfc_…`). Wins over Settings. Secret | [DCFC Tracker](../features/dcfc.md) |
| `APERTURE_NOTIFY_URL` | unset | ntfy topic or webhook URL on your private network. Secret. *Next* | [Notifications](../features/notifications.md) |
| `APERTURE_NOTIFY_TOKEN` | unset | Bearer token for that URL. Secret. *Next* | [Notifications](../features/notifications.md) |
| `APERTURE_ANTHROPIC_API_KEY` | unset | Anthropic key (`sk-ant-…`). Wins over Settings. Secret. *Next* | [Ion](../features/ion.md) |
| `APERTURE_CAR_CONTROL` | `off` | Runtime kill switch for car commands. *Next* | [Car commands](../features/car-commands.md) |
| `TESLAMATEAPI_URL` | unset | e.g. `http://teslamateapi:8080`. Read only when car control is on. *Next* | Car commands |
| `TESLAMATEAPI_TOKEN` | unset | TeslaMateApi's `API_TOKEN`. Secret. *Next* | Car commands |
| `APERTURE_CAR_COMMANDS` | all supported | Comma-separated allowlist of command names. *Next* | Car commands |
| `APERTURE_CAR_COMMAND_TIMEOUT_SECS` | `20` | 1–120. *Next* | Car commands |

## Network policy

| Name | Default | Description | Feature |
|---|---|---|---|
| `APERTURE_EGRESS_PROXY` | unset | `http(s)://` forward proxy for external calls only. *Next* | [Egress policy](../security/egress.md) |
| `APERTURE_EGRESS_ALLOW_TAILNET` | `0` | `1` lets internal clients reach `100.64.0.0/10`. *Next* | [Egress policy](../security/egress.md) |

## Build arguments

| Name | Default | Description |
|---|---|---|
| `APERTURE_FEATURES` | empty | `car-control` builds the control-capable image. *Next* |

## Generating values

```sh
openssl rand -hex 32                      # secrets: APERTURE_PROXY_SECRET, APERTURE_SESSION_SECRET, TESLAMATEAPI_TOKEN
docker run --rm -it python:3-slim sh -c \
  'pip -q install argon2-cffi && python -c "import argon2,getpass; print(argon2.PasswordHasher().hash(getpass.getpass()))"'
                                          # APERTURE_PASSWORD_HASH
```
