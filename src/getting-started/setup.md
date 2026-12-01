# Initial setup

This guide adds Aperture to an existing TeslaMate stack and makes it reachable over Tailscale. It takes about ten
minutes. For Pangolin or Cloudflare, follow steps 1–4 here, then jump to [Remote access](../access/index.md).

All commands run in your **TeslaMate folder**, the one that holds TeslaMate's `docker-compose.yml`.

## 1. Clone Aperture

```sh
cd /path/to/teslamate
git clone https://github.com/Anrew3/Aperture---SelfHosted-TeslaMate-Modern-UI.git aperture
```

## 2. Create the state folder

Aperture keeps keys you enter in Settings in `aperture/state/secrets.env`. The container runs as uid `65532`, so
that user must own the folder.

```sh
mkdir -p aperture/state aperture/tiles aperture/tailscale
sudo chown 65532:65532 aperture/state
chmod 700 aperture/state
```

> [!WARNING]
> `aperture/state/` holds secrets. It is gitignored in the Aperture repo. Never commit it, and back it up privately.
> See [Backups](backups.md).

## 3. Create a least-privilege database role

Aperture does not use TeslaMate's database owner. It gets its own `aperture` role that can read TeslaMate's tables,
can write only geofences and charge costs, and cannot read the encrypted Tesla tokens.

1. Generate a password:
   ```sh
   openssl rand -hex 24
   ```
2. Create the role (paste the password between the inner single quotes):
   ```sh
   docker compose exec -T database psql -U teslamate teslamate \
     -v pw="'<APERTURE_DB_PASSWORD>'" < aperture/deploy/sql/aperture-role.sql
   ```
3. Add the same password to TeslaMate's `.env` file:
   ```sh
   echo 'APERTURE_DB_PASS=<APERTURE_DB_PASSWORD>' >> .env
   ```

What the role can do:

| Permission | Why |
|---|---|
| `SELECT` on all TeslaMate tables, **except** `tokens` | Read drives, charges, positions and settings |
| `INSERT/UPDATE/DELETE` on `geofences` | The geofence editor |
| `UPDATE (cost, geofence_id)` on `charging_processes` | Edit a session's cost, reassign geofences |
| `UPDATE (start_geofence_id, end_geofence_id)` on `drives` | Reassign geofences |
| Owner of schema `aperture` | Aperture's own settings, price suggestions and logs |

## 4. Add the services to your compose file

Open TeslaMate's `docker-compose.yml` and add these two services. `aperture-ts` is a Tailscale sidecar. Aperture
shares its network namespace and listens on `127.0.0.1`, so the tailnet is the only way in.

```yaml
services:
  # ... teslamate, database, grafana, mosquitto stay as they are ...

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

  aperture:
    build: ./aperture
    restart: unless-stopped
    network_mode: service:aperture-ts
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
      # - APERTURE_ALLOWED_USERS=you@example.com
    volumes:
      - ./aperture/tiles:/data/tiles:ro
      - ./aperture/state:/data/state

volumes:
  aperture-ts-state:
```

> [!TIP]
> If your Mosquitto broker requires a login, add `MQTT_USERNAME` and `MQTT_PASSWORD`. If TeslaMate uses
> `MQTT_NAMESPACE`, set the same value for Aperture. See [Environment variables](../reference/env.md).

## 5. Configure Tailscale

1. Copy the serve config:
   ```sh
   cp aperture/deploy/tailscale/serve.json aperture/tailscale/serve.json
   ```
2. In the Tailscale admin console, create an auth key (**Settings → Keys → Generate auth key**). Tag it if you use
   ACL tags.
3. Add it to `.env`:
   ```sh
   echo 'TS_AUTHKEY=<TS_AUTHKEY>' >> .env
   ```

More detail, including the user allowlist, is on the [Tailscale](../access/tailscale.md) page.

## 6. First run

```sh
docker compose up -d --build aperture aperture-ts
```

The first build compiles the Rust backend and the React front end and takes a few minutes. Later builds are cached.

## 7. Verify it is healthy

1. Check the logs:
   ```sh
   docker compose logs --tail 50 aperture
   ```
   You should see the listen address, `auth=tailscale`, a database connection and an MQTT subscription. You should
   **not** see any password or key.
2. Ask the health endpoint from inside the sidecar:
   ```sh
   docker compose exec aperture-ts wget -qO- http://127.0.0.1:8080/api/v1/health
   ```
   Expect:
   ```json
   {"status":"ok","db":true,"mqtt":true,"teslamate_schema_version":"…","version":"…"}
   ```
   `"status":"degraded"` means the database or MQTT is not reachable. Check the host names and the password.
3. Open `https://aperture.your-tailnet.ts.net` on a device in your tailnet. You land straight on the dashboard.

## Next steps

- Add a [street basemap](../features/drives-heatmap.md#offline-maps).
- Set your currency in **Settings**, then check [charging costs](../features/charging.md).
- Read the [security overview](../security/index.md) and lock things down further if you like.
