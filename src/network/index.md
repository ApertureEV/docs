# One compose file, explained

This section walks through a single `docker-compose.yml` that runs everything together:

- **TeslaMate** with its `database` (Postgres) and `mosquitto` (MQTT)
- **Aperture** with its Tailscale sidecar
- **ntfy** for notifications
- **TeslaMateApi** for car commands (optional)
- an **egress proxy** that is Aperture's only door to the internet

You don't need all of it. Start with TeslaMate and Aperture, and add the rest when you want the feature. Each block is
labelled so you can copy just the parts you need.

> [!NOTE]
> **Coming in the next release.** ntfy notifications, TeslaMateApi car commands, the in-app egress guard and the
> `APERTURE_EGRESS_PROXY` setting are in review in the main repository. Everything else on this page works today.

## The network diagram

```text
                    internet
                       │
   ┌───────────────────┼──────────────────────── network: default ──────────────────────────┐
   │                   │                                                                    │
   │   teslamate ──────┤ (Tesla API)       teslamateapi ──┤ (Tesla API, for commands)       │
   │   aperture-ts ────┤ (tailnet)         ntfy-ts ───────┤ (tailnet, optional)              │
   │   grafana                                                                              │
   └──────┬───────────────────────────────────┬──────────────────────────────┬──────────────┘
          │                                   │                              │
   ┌──────┴───────────── network: backend  (internal: true, no route out) ───┴──────────────┐
   │                                                                                        │
   │  database:5432 ◀── teslamate, grafana, aperture (read-only role), teslamateapi         │
   │  mosquitto:1883 ◀── teslamate (publishes), aperture, teslamateapi                      │
   │  ntfy:80 ◀──────── aperture (POST notifications)                                       │
   │  teslamateapi:8080 ◀── aperture (commands, only if enabled)                            │
   │  egress-proxy:3128 ◀── aperture (HTTPS CONNECT to allowlisted hosts only)              │
   │                                                                                        │
   └──────────────────────────────────────────┬─────────────────────────────────────────────┘
                                              │
                            ┌─────────────────┴──── network: egress ─────┐
                            │  egress-proxy ──▶ dcfctracker.com,          │
                            │                   your AI provider,         │
                            │                   <team>.cloudflareaccess.com
                            └─────────────────────────────────────────────┘
```

The idea in one sentence: **the services that hold your data live on a network with no route to the internet**, and
anything that needs the internet joins a second network on purpose.

## The complete file

Save it as `docker-compose.yml` in your TeslaMate folder, next to `.env`. Every secret comes from `.env`
(see [Environment per service](environment.md)).

```yaml
# TeslaMate + Aperture + ntfy + TeslaMateApi + egress proxy.
# Placeholders only. Secrets live in .env (never commit it).

services:
  # ── TeslaMate (your existing services, now on two networks) ─────────────
  teslamate:
    image: teslamate/teslamate:latest
    restart: always
    environment:
      - ENCRYPTION_KEY=${TM_ENCRYPTION_KEY}
      - DATABASE_USER=teslamate
      - DATABASE_PASS=${TM_DB_PASS}
      - DATABASE_NAME=teslamate
      - DATABASE_HOST=database
      - MQTT_HOST=mosquitto
    ports:
      - 127.0.0.1:4000:4000           # as in your existing setup
    volumes:
      - ./import:/opt/app/import
    cap_drop: [all]
    networks: [default, backend]      # needs Tesla's API and the database

  database:
    image: postgres:17
    restart: always
    environment:
      - POSTGRES_USER=teslamate
      - POSTGRES_PASSWORD=${TM_DB_PASS}
      - POSTGRES_DB=teslamate
    volumes:
      - teslamate-db:/var/lib/postgresql/data
    networks: [backend]               # no internet

  grafana:
    image: teslamate/grafana:latest
    restart: always
    environment:
      - DATABASE_USER=teslamate
      - DATABASE_PASS=${TM_DB_PASS}
      - DATABASE_NAME=teslamate
      - DATABASE_HOST=database
    ports:
      - 127.0.0.1:3000:3000
    volumes:
      - teslamate-grafana-data:/var/lib/grafana
    networks: [default, backend]

  mosquitto:
    image: eclipse-mosquitto:2
    restart: always
    command: mosquitto -c /mosquitto-no-auth.conf
    volumes:
      - mosquitto-conf:/mosquitto/config
      - mosquitto-data:/mosquitto/data
    networks: [backend]               # no internet

  # ── Aperture ────────────────────────────────────────────────────────────
  aperture-ts:
    image: tailscale/tailscale:stable
    hostname: aperture
    restart: unless-stopped
    environment:
      - TS_AUTHKEY=${TS_AUTHKEY}
      - TS_STATE_DIR=/var/lib/tailscale
      - TS_SERVE_CONFIG=/config/serve.json
      - TS_USERSPACE=false
    volumes:
      - aperture-ts-state:/var/lib/tailscale
      - ./aperture/tailscale/serve.json:/config/serve.json:ro
    devices:
      - /dev/net/tun:/dev/net/tun
    cap_add: [NET_ADMIN, SYS_MODULE]
    networks: [default, backend]      # tailscaled must reach the tailnet

  aperture:
    build: ./aperture                 # default build: read-only, no car-control code
    restart: unless-stopped
    network_mode: service:aperture-ts # shares the sidecar's network namespace
    depends_on: [aperture-ts, database, mosquitto]
    read_only: true
    cap_drop: [ALL]
    security_opt: [no-new-privileges:true]
    environment:
      - DATABASE_HOST=database
      - DATABASE_NAME=teslamate
      - DATABASE_USER=aperture
      - DATABASE_PASS=${APERTURE_DB_PASS}
      - MQTT_HOST=mosquitto
      - APERTURE_BIND=127.0.0.1:8080
      - APERTURE_AUTH=tailscale
      - APERTURE_ALLOWED_USERS=you@example.com
      # Internet traffic (DCFC Tracker, AI provider) only through the proxy:
      - APERTURE_EGRESS_PROXY=http://egress-proxy:3128
      # Notifications to ntfy on the backend network (or enter them in Settings):
      - APERTURE_NOTIFY_URL=http://ntfy/<RANDOM_TOPIC>
      - APERTURE_NOTIFY_TOKEN=${APERTURE_NOTIFY_TOKEN}
      # Car control: OFF. Needs a car-control build AND these lines. See teslamateapi.md.
      # - APERTURE_CAR_CONTROL=on
      # - TESLAMATEAPI_URL=http://teslamateapi:8080
      # - TESLAMATEAPI_TOKEN=${TESLAMATEAPI_TOKEN}
      # - APERTURE_CAR_COMMANDS=charge_start,charge_stop,set_charge_limit
    volumes:
      - ./aperture/tiles:/data/tiles:ro
      - ./aperture/state:/data/state

  # ── ntfy (notifications) ────────────────────────────────────────────────
  ntfy-ts:                            # optional: lets your phone reach ntfy over the tailnet
    image: tailscale/tailscale:stable
    hostname: ntfy
    restart: unless-stopped
    environment:
      - TS_AUTHKEY=${TS_AUTHKEY}
      - TS_STATE_DIR=/var/lib/tailscale
      - TS_SERVE_CONFIG=/config/serve.json
      - TS_USERSPACE=false
    volumes:
      - ntfy-ts-state:/var/lib/tailscale
      - ./ntfy/serve.json:/config/serve.json:ro
    devices:
      - /dev/net/tun:/dev/net/tun
    cap_add: [NET_ADMIN, SYS_MODULE]
    networks:
      default: {}
      backend:
        aliases: [ntfy]               # Aperture posts to http://ntfy/<topic>

  ntfy:
    image: binwiederhier/ntfy:latest
    restart: unless-stopped
    command: serve
    network_mode: service:ntfy-ts
    environment:
      - NTFY_BASE_URL=https://ntfy.your-tailnet.ts.net
      - NTFY_LISTEN_HTTP=:80
      - NTFY_AUTH_FILE=/var/lib/ntfy/user.db
      - NTFY_AUTH_DEFAULT_ACCESS=deny-all
      - NTFY_CACHE_FILE=/var/lib/ntfy/cache.db
      - NTFY_BEHIND_PROXY=true
    volumes:
      - ntfy-data:/var/lib/ntfy

  # ── TeslaMateApi (car commands, optional) ───────────────────────────────
  teslamateapi:
    image: tobiasehlert/teslamateapi:latest
    restart: unless-stopped
    environment:
      - DATABASE_USER=teslamate
      - DATABASE_PASS=${TM_DB_PASS}
      - DATABASE_NAME=teslamate
      - DATABASE_HOST=database
      - ENCRYPTION_KEY=${TM_ENCRYPTION_KEY}
      - MQTT_HOST=mosquitto
      - TZ=America/Los_Angeles
      - API_TOKEN=${TESLAMATEAPI_TOKEN}
      - ENABLE_COMMANDS=true
      - COMMANDS_CHARGING=true        # only the groups you want; see teslamateapi.md
    networks: [default, backend]      # needs Tesla's API to send commands
    # no ports: only Aperture on the backend network can reach it

  # ── Egress proxy (Aperture's only way out) ──────────────────────────────
  egress-proxy:
    image: ubuntu/squid:latest
    restart: unless-stopped
    volumes:
      - ./egress-proxy/squid.conf:/etc/squid/squid.conf:ro
    networks: [backend, egress]

networks:
  default: {}                         # TeslaMate's normal network, with internet
  backend:
    internal: true                    # no route to the internet
  egress: {}                          # only the proxy joins this one

volumes:
  teslamate-db:
  teslamate-grafana-data:
  mosquitto-conf:
  mosquitto-data:
  aperture-ts-state:
  ntfy-ts-state:
  ntfy-data:
```

### The two small config files

`ntfy/serve.json`, the same shape as Aperture's:

```json
{
  "TCP": { "443": { "HTTPS": true } },
  "Web": {
    "${TS_CERT_DOMAIN}:443": {
      "Handlers": { "/": { "Proxy": "http://127.0.0.1:80" } }
    }
  }
}
```

`egress-proxy/squid.conf`, which allows HTTPS `CONNECT` to the allowlisted hosts and nothing else:

```text
http_port 3128

acl SSL_ports port 443
acl CONNECT method CONNECT
acl allowed dstdomain dcfctracker.com
acl allowed dstdomain api.anthropic.com
acl allowed dstdomain your-team.cloudflareaccess.com

http_access allow CONNECT SSL_ports allowed
http_access deny all

cache deny all
access_log stdio:/dev/stdout
```

Keep only the hosts for features you use. Add your AI provider's API host if you pick a different one (see
[Ion](../features/ion.md)).

## Bring it up

1. Fill in `.env` (see [Environment per service](environment.md)).
2. Create the folders and files:
   ```sh
   mkdir -p aperture/state aperture/tiles aperture/tailscale ntfy egress-proxy
   sudo chown 65532:65532 aperture/state
   cp aperture/deploy/tailscale/serve.json aperture/tailscale/serve.json
   ```
   Then save `ntfy/serve.json` and `egress-proxy/squid.conf` from above.
3. Start everything:
   ```sh
   docker compose up -d --build
   ```
4. Check what each container is attached to:
   ```sh
   docker inspect -f '{{.Name}} {{range $k, $v := .NetworkSettings.Networks}}{{$k}} {{end}}' $(docker compose ps -q)
   ```

> [!WARNING]
> **Moving `database` and `mosquitto` to `backend` only** cuts them off from anything else on `default`. If Home
> Assistant, Node-RED or another tool reads TeslaMate's MQTT, either add it to `backend` or keep `mosquitto` on both
> networks.

> [!IMPORTANT]
> **Tailscale and Docker-level lockdown.** `aperture` shares `aperture-ts`'s network namespace, and `aperture-ts`
> needs the internet to reach your tailnet. So in this file Docker cannot stop Aperture from reaching the internet
> directly. The in-app guard still does, and `APERTURE_EGRESS_PROXY` sends its permitted traffic through the proxy.
> If you want Docker itself to enforce the policy, use the [hardened topology](../security/hardened.md) with Pangolin
> or Cloudflare, where Aperture sits on internal networks only.

## Read next

- [Who talks to whom](connections.md): every connection in the diagram, and why.
- [Environment per service](environment.md): the `.env` file and each service's variables.
- [TeslaMateApi and the kill switch](teslamateapi.md): car commands, step by step.
