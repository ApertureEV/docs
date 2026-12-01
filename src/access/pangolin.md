# Pangolin

[Pangolin](https://github.com/fosrl/pangolin) is a self-hosted tunnelled reverse proxy with single sign-on. You open
`https://aperture.example.com` in any browser, sign in at Pangolin, and land on the dashboard.

```text
 browser ──HTTPS──▶ Pangolin server (SSO: Traefik + Badger) ══WireGuard══▶ newt ──HTTP──▶ aperture:8080
                     adds Remote-Email, Remote-User,                       (172.31.250.2)
                     X-Aperture-Proxy-Secret
```

## How it works

- The **newt** connector runs next to Aperture, dials out to your Pangolin server and forwards each request to
  `http://aperture:8080`. No inbound port is opened at home.
- After SSO, Pangolin's Badger middleware adds `Remote-User`, `Remote-Email`, `Remote-Name` and `Remote-Role` and
  strips any copies the browser sent.
- Aperture accepts those headers **only** when both checks pass:
  1. the TCP peer is in `APERTURE_TRUSTED_PROXIES` (newt's fixed address), and
  2. the request carries the shared secret in `X-Aperture-Proxy-Secret`, compared in constant time.

  `X-Forwarded-For` is never used for this decision.

## Step by step

All files are in `aperture/deploy/pangolin/`.

1. **Create the site.** In the Pangolin dashboard go to **Sites → Add site → Newt**. Copy the endpoint, ID and
   secret.
2. **Create `.env`:**
   ```sh
   cd aperture/deploy/pangolin
   cp .env.example .env && chmod 600 .env
   ```
   Fill it in:
   ```sh
   PANGOLIN_ENDPOINT=https://pangolin.example.com
   NEWT_ID=<NEWT_ID>
   NEWT_SECRET=<NEWT_SECRET>
   APERTURE_DB_PASS=<APERTURE_DB_PASSWORD>
   APERTURE_PROXY_SECRET=<RANDOM_64_HEX_CHARS>
   ```
3. **Generate the shared secret** and paste it as `APERTURE_PROXY_SECRET`:
   ```sh
   openssl rand -hex 32
   ```
4. **Point at TeslaMate's network.** Find its name with `docker network ls` (usually `<folder>_default`) and set it
   under `networks.teslamate.name` in `docker-compose.yml`.
5. **Start newt and Aperture:**
   ```sh
   docker compose up -d
   ```
   newt gets the fixed address `172.31.250.2` on a small private network (`172.31.250.0/29`) shared only with
   Aperture.
6. **Create the resource.** Go to **Resources → Add resource**:
   - **Type:** HTTPS resource, domain `aperture.example.com`, site: the newt site.
   - **Target:** method `http`, host `aperture`, port `8080`.
   - **Authentication → Use Platform SSO:** on. Allow only the users or roles who may see the car.
   - **Forward identity headers:** on (the default since Pangolin 1.25).
   - **Proxy → Custom Headers:** add
     ```text
     X-Aperture-Proxy-Secret: <the value from step 3>
     ```
     then click **Save Proxy Settings**.
   - Do **not** enable share links, PIN or password auth for this resource. They carry no user identity, so Aperture
     would answer 401.
7. Open `https://aperture.example.com`, sign in at Pangolin, and you land on the dashboard.

## Aperture settings

| Variable | Value |
|---|---|
| `APERTURE_AUTH` | `pangolin` |
| `APERTURE_BIND` | `0.0.0.0:8080` (newt is another container) |
| `APERTURE_TRUSTED_PROXIES` | `172.31.250.2/32`. CIDRs matched against the TCP peer |
| `APERTURE_PROXY_SECRET` | At least 32 characters. Must equal the custom header |
| `APERTURE_PROXY_SECRET_HEADER` | Default `X-Aperture-Proxy-Secret` |
| `APERTURE_PROXY_USER_HEADER` | Default `Remote-Email,Remote-User`. The first non-empty one wins |
| `APERTURE_ALLOWED_USERS` | `you@example.com`. Recommended second check |
| `APERTURE_LOGOUT_URL` | `https://pangolin.example.com/`. Where **Sign out** sends you |

At least one of `APERTURE_TRUSTED_PROXIES` or `APERTURE_PROXY_SECRET` is required, or Aperture refuses to start.
**Set both.** The trusted-peer check stops other containers from spoofing headers; the secret covers Docker IP reuse
and misconfigured networks.

> [!NOTE]
> **Signing out.** Pangolin's resource cookie is HttpOnly and scoped to the resource domain, and Pangolin has no
> public logout URL an app can call. Signing out of the Pangolin dashboard ends its resource sessions too. Set
> `APERTURE_LOGOUT_URL` to your dashboard URL so **Sign out** takes you there.

## Verify it works

- [ ] `docker compose logs newt` shows a connected tunnel.
- [ ] The site shows **Online** in the Pangolin dashboard.
- [ ] A private window at `https://aperture.example.com` redirects to Pangolin's sign-in page.
- [ ] After sign-in, **Settings** shows your email and auth mode `pangolin`.
- [ ] A request from another container is refused:
  ```sh
  docker run --rm --network teslamate_default curlimages/curl -s -o /dev/null -w '%{http_code}\n' \
    -H 'Remote-Email: you@example.com' http://aperture:8080/api/v1/auth/me
  # 401
  ```
- [ ] No host port: `docker compose port aperture 8080` prints nothing.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Aperture exits with "needs APERTURE_TRUSTED_PROXIES … and/or APERTURE_PROXY_SECRET" | Set both variables. |
| "APERTURE_PROXY_SECRET must be at least 32 characters" | Use `openssl rand -hex 32` (64 characters). |
| 401 after signing in | The custom header is missing or different. Re-check the resource's **Custom Headers** and click **Save Proxy Settings**. |
| 401 with share link or PIN | Expected. Those methods carry no identity. Use Platform SSO. |
| 502 from Pangolin | newt can't reach `aperture:8080`. Both must be on `aperture-edge`, and Aperture must bind `0.0.0.0:8080`. |
| Health shows `"db":false` | Aperture isn't on TeslaMate's network. Fix `networks.teslamate.name`. |
| Live updates stop after a while | Check Pangolin/Traefik timeouts. Aperture sends a keep-alive every 15 s. |

## Other SSO proxies

oauth2-proxy, Authelia, authentik and similar can use `APERTURE_AUTH=proxy_header`:

```yaml
      - APERTURE_AUTH=proxy_header
      - APERTURE_PROXY_USER_HEADER=X-Forwarded-Email
      - APERTURE_TRUSTED_PROXIES=<PROXY_CONTAINER_IP>/32
      - APERTURE_PROXY_SECRET=${APERTURE_PROXY_SECRET}
      - APERTURE_LOGOUT_URL=https://auth.example.com/logout
```

The same trusted-peer and shared-secret rules apply. `APERTURE_PROXY_USER_HEADER` is required in this mode.
