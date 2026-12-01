# Cloudflare Tunnel + Access

`cloudflared` runs next to Aperture and connects out to Cloudflare. Cloudflare Access puts single sign-on in front of
`aperture.example.com` and adds a signed JWT to every request. Aperture verifies that token itself, on every request.

```text
 browser ──HTTPS──▶ Cloudflare edge (Access SSO) ══tunnel══▶ cloudflared ──HTTP──▶ aperture:8080
                     adds Cf-Access-Jwt-Assertion                              verifies the JWT
```

> [!NOTE]
> Cloudflare terminates TLS, so Cloudflare can see the traffic. If that matters to you, use
> [Tailscale](tailscale.md) or [Pangolin](pangolin.md).

## Step by step

All files are in `aperture/deploy/cloudflare/`.

1. **Create the tunnel.** In the Zero Trust dashboard go to **Networks → Tunnels → Create a tunnel → Cloudflared**.
   Name it, and copy the **tunnel token** from the install command.
2. **Create `.env`:**
   ```sh
   cd aperture/deploy/cloudflare
   cp .env.example .env && chmod 600 .env
   ```
   ```sh
   TUNNEL_TOKEN=<TUNNEL_TOKEN>
   APERTURE_DB_PASS=<APERTURE_DB_PASSWORD>
   APERTURE_CF_TEAM_DOMAIN=your-team.cloudflareaccess.com
   APERTURE_CF_AUD=<AUD_TAG>
   ```
3. **Add a public hostname** to the tunnel: `aperture.example.com` → service `http://aperture:8080`.
4. **Create the Access application.** Go to **Access → Applications → Add an application → Self-hosted**.
   - Domain: `aperture.example.com`.
   - Add an **Allow** policy that includes only you, for example **Include → Emails → `you@example.com`**.
5. **Copy the AUD tag.** Open the application. Under **Additional settings** (or **Overview**), copy the
   **Application Audience (AUD) Tag** into `APERTURE_CF_AUD`.
6. **Set the team domain.** Your team domain is shown in the Zero Trust dashboard under **Settings**. Put it in
   `APERTURE_CF_TEAM_DOMAIN`, for example `your-team.cloudflareaccess.com`.
7. **Optional, defence in depth:** in the tunnel's public hostname settings, turn on **Additional application
   settings → Access → Protect with Access** with the same AUD tag, so `cloudflared` also rejects requests without a
   valid token.
8. **Point at TeslaMate's network** (`networks.teslamate.name`, see `docker network ls`) and start:
   ```sh
   docker compose up -d
   ```
9. Open `https://aperture.example.com` and sign in at Access.

## What Aperture checks on every request

- The token comes from the `Cf-Access-Jwt-Assertion` header, or the `CF_Authorization` cookie.
- The signature is RS256, checked against your team's keys at `https://<team>/cdn-cgi/access/certs`.
- `aud` contains `APERTURE_CF_AUD`, and `iss` equals `https://<team>`.
- `exp` and `nbf` are checked with 30 s of leeway, and `type` is `app`.
- `email` must be present. Service tokens have no email and are refused.
- `Cf-Access-Authenticated-User-Email` is **never** trusted on its own.

Signing keys are cached and refreshed hourly. A token with an unknown key ID triggers an immediate refetch, at most
once every 30 s. If a fetch fails, cached keys stay in use. This key fetch is the only outbound call this mode adds.

> [!IMPORTANT]
> The team domain must end in `.cloudflareaccess.com`. In the next release the egress guard enforces this, because
> the key endpoint is on the [egress allowlist](../security/egress.md).

## Signing out

**Sign out** sends you to `/cdn-cgi/access/logout`. This ends your Access session for **every** application in your
Cloudflare team, not just Aperture.

## Caching and streaming

- **Live updates** are sent as `text/event-stream` with no buffering or compression, and a keep-alive every 15 s, so
  Cloudflare's ~100 s idle timeout never closes the stream.
- **API and `index.html`** are `no-store`. Hashed `/assets/*` are immutable for a year and safe to cache.
- **PMTiles** are served with HTTP Range and `Cache-Control: private`. **Do not** add a "Cache Everything" rule for
  `/tiles/*`: on a miss Cloudflare may drop the `Range` header and fetch the whole file.

## Verify it works

- [ ] The tunnel shows **Healthy** in Zero Trust.
- [ ] A private window at `https://aperture.example.com` redirects to the Access login.
- [ ] After sign-in, **Settings** shows your email and auth mode `cloudflare_access`.
- [ ] A request from another container without a token is refused:
  ```sh
  docker run --rm --network teslamate_default curlimages/curl -s -o /dev/null -w '%{http_code}\n' \
    -H 'Cf-Access-Authenticated-User-Email: you@example.com' http://aperture:8080/api/v1/auth/me
  # 401
  ```
- [ ] **Sign out** returns you to the Access login.
- [ ] No host port: `docker compose port aperture 8080` prints nothing.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Aperture exits with "requires APERTURE_CF_TEAM_DOMAIN" or "APERTURE_CF_AUD" | Set both in `.env`. |
| "must be a host name like your-team.cloudflareaccess.com" | Use the bare host name, without a path. `https://` is stripped for you. |
| 401 after signing in | Wrong AUD tag (it must be the application's, not the tunnel's), or the team domain is wrong so the issuer doesn't match. |
| 401 for a service token | Expected. Service tokens have no email. |
| 502 or 1033 from Cloudflare | The tunnel is down or the service URL is wrong. It must be `http://aperture:8080`, and Aperture must bind `0.0.0.0:8080`. |
| Map tiles load slowly or fully | Remove any cache rule matching `/tiles/*`. |
| Health shows `"db":false` | Aperture isn't on TeslaMate's network. Fix `networks.teslamate.name`. |
