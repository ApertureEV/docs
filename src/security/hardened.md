# Hardened topology

> [!NOTE]
> **Coming in the next release.** This topology uses `APERTURE_EGRESS_PROXY` and the egress guard, both in review in
> the main repository. The Docker parts work with any Docker Engine today.

The in-app [guard](guard.md) already limits where Aperture can connect. The hardened topology adds a second, separate
wall: **Docker itself** gives Aperture no route to the internet, so the only way out is a filtering proxy you control.

## The layout

```text
                         internet
                            │
      ┌─────────────────────┼─────────────── network: outside ───────────────┐
      │   cloudflared (or newt)          teslamate          egress-proxy       │
      └──────┬────────────────────────────────┬─────────────────┬────────────┘
             │                                │                 │
   ┌─────────┴──── network: edge (internal) ──┐                 │
   │   cloudflared ──HTTP──▶ aperture:8080     │                 │
   └──────────────────────────┬───────────────┘                 │
                              │                                 │
   ┌──────────────────────────┴──── network: backend (internal) ┴───────────┐
   │   aperture ──▶ database, mosquitto, ntfy, teslamateapi                  │
   │   aperture ──▶ egress-proxy:3128 ──CONNECT──▶ allowlisted hosts only    │
   └─────────────────────────────────────────────────────────────────────────┘
```

Aperture is **only** on `edge` and `backend`, and both are `internal: true`. It has no gateway. Its one exit is the
proxy, which allows `CONNECT` to the hosts in your [egress policy](egress.md) and nothing else.

> [!IMPORTANT]
> This works with **Cloudflare** or **Pangolin**, because their connectors are separate containers. With Tailscale,
> Aperture shares the sidecar's network namespace, and the sidecar needs the internet. There the in-app guard is the
> enforcement layer, and the proxy is used for permitted traffic. See the note in
> [One compose file](../network/index.md#bring-it-up).

## Compose (Cloudflare example)

Add these to the stack from [One compose file](../network/index.md), replacing `aperture-ts` and the Tailscale-mode
`aperture`:

```yaml
services:
  cloudflared:
    image: cloudflare/cloudflared:latest
    restart: unless-stopped
    command: tunnel --no-autoupdate run
    environment:
      - TUNNEL_TOKEN=${TUNNEL_TOKEN}
    networks: [edge, outside]

  aperture:
    build: ./aperture
    restart: unless-stopped
    read_only: true
    cap_drop: [ALL]
    security_opt: [no-new-privileges:true]
    environment:
      - DATABASE_HOST=database
      - DATABASE_NAME=teslamate
      - DATABASE_USER=aperture
      - DATABASE_PASS=${APERTURE_DB_PASS}
      - MQTT_HOST=mosquitto
      - APERTURE_BIND=0.0.0.0:8080
      - APERTURE_AUTH=cloudflare_access
      - APERTURE_CF_TEAM_DOMAIN=your-team.cloudflareaccess.com
      - APERTURE_CF_AUD=${APERTURE_CF_AUD}
      - APERTURE_ALLOWED_USERS=you@example.com
      - APERTURE_EGRESS_PROXY=http://egress-proxy:3128
    volumes:
      - ./aperture/tiles:/data/tiles:ro
      - ./aperture/state:/data/state
    networks: [edge, backend]          # both internal: no route out

  egress-proxy:
    image: ubuntu/squid:latest
    restart: unless-stopped
    volumes:
      - ./egress-proxy/squid.conf:/etc/squid/squid.conf:ro
    networks: [backend, outside]

networks:
  edge:
    internal: true
  backend:
    internal: true
  outside: {}                          # TeslaMate's default network works too
```

Use the `squid.conf` from [One compose file](../network/index.md#the-two-small-config-files). For Pangolin, swap
`cloudflared` for `newt` and keep its fixed address on `edge` (see `deploy/pangolin/docker-compose.yml` in the main
repo).

## Prove it works

The Aperture image is distroless and has no shell. To test from **inside its network namespace**, run a throwaway
curl container that joins it:

```sh
APERTURE=$(docker compose ps -q aperture)
probe() { docker run --rm --network "container:$APERTURE" curlimages/curl -sS -m 8 "$@"; }
```

1. **No direct internet.** This must fail:
   ```sh
   probe -o /dev/null https://example.com && echo "LEAK" || echo "blocked (good)"
   ```
2. **The proxy refuses hosts that are not allowlisted.** Expect `403`:
   ```sh
   probe -o /dev/null -w '%{http_code}\n' -x http://egress-proxy:3128 https://example.com
   ```
3. **The proxy allows a host that is.** Expect a normal HTTP status (for example `200` or `301`):
   ```sh
   probe -o /dev/null -w '%{http_code}\n' -x http://egress-proxy:3128 https://dcfctracker.com
   ```
4. **Private services still work.** Expect `true`:
   ```sh
   docker run --rm --network "container:$APERTURE" curlimages/curl -s http://127.0.0.1:8080/api/v1/health
   ```
   and check `"db":true,"mqtt":true`.
5. **Networks are internal.** Both must print `true`:
   ```sh
   for n in edge backend; do docker network inspect -f '{{.Internal}}' "$(docker network ls -q -f name=_$n)"; done
   ```
6. **Watch the proxy log** while you use DCFC Tracker or Ion. Only allowlisted hosts appear:
   ```sh
   docker compose logs -f egress-proxy
   ```
7. **Aperture agrees.** The startup line and `Health.egress` list the same hosts as `squid.conf`.

If step 1 prints `LEAK`, Aperture is attached to a non-internal network. Run
`docker inspect -f '{{json .NetworkSettings.Networks}}' "$APERTURE"` and remove the extra one.
