# Tailscale

The default and most private option. Aperture is reachable only from devices in your tailnet, at
`https://aperture.your-tailnet.ts.net`, with automatic HTTPS and no host ports.

```text
 your device ──tailnet (WireGuard)──▶ aperture-ts: tailscale serve :443 ──▶ 127.0.0.1:8080 aperture
                                        adds Tailscale-User-Login
```

## How it works

- `aperture` runs with `network_mode: service:aperture-ts`, so both containers share one network namespace.
- Aperture binds `127.0.0.1:8080`. Only processes in that namespace can reach it, which means only `tailscale serve`.
- `tailscale serve` terminates HTTPS with a certificate for your `ts.net` name and adds the
  **`Tailscale-User-Login`** header with the signed-in user's login.
- In `APERTURE_AUTH=tailscale` mode Aperture trusts that header **only because** the socket is loopback. It refuses
  to start on any other address unless you set `APERTURE_ALLOW_NON_LOOPBACK=true`, which you should not need.

## Step by step

1. **Enable HTTPS in your tailnet.** In the Tailscale admin console, open **DNS**, make sure **MagicDNS** is on, and
   turn on **HTTPS Certificates**.
2. **Create an auth key.** Go to **Settings → Keys → Generate auth key**. A one-off key is fine. If you use ACL tags,
   pick a tag such as `tag:aperture`.
3. **Add it to `.env`:**
   ```sh
   echo 'TS_AUTHKEY=<TS_AUTHKEY>' >> .env
   ```
4. **Copy the serve config:**
   ```sh
   mkdir -p aperture/tailscale
   cp aperture/deploy/tailscale/serve.json aperture/tailscale/serve.json
   ```
   It contains:
   ```json
   {
     "TCP": { "443": { "HTTPS": true } },
     "Web": {
       "${TS_CERT_DOMAIN}:443": {
         "Handlers": { "/": { "Proxy": "http://127.0.0.1:8080" } }
       }
     }
   }
   ```
5. **Add the services** `aperture-ts` and `aperture` from [Initial setup](../getting-started/setup.md#4-add-the-services-to-your-compose-file).
   Keep `APERTURE_BIND=127.0.0.1:8080` and `APERTURE_AUTH=tailscale`.
6. **Set the allowlist** (recommended):
   ```yaml
         - APERTURE_ALLOWED_USERS=you@example.com,partner@example.com
   ```
   Logins are compared case-insensitively. Anyone else in your tailnet gets a 401.
7. **Start it:**
   ```sh
   docker compose up -d --build aperture aperture-ts
   ```
8. Open `https://aperture.your-tailnet.ts.net`.

### Limit who can reach it at the network level

Add an ACL grant so only your own devices can reach the node at all. With a tag:

```json
{
  "grants": [
    { "src": ["you@example.com"], "dst": ["tag:aperture"], "ip": ["443"] }
  ]
}
```

> [!NOTE]
> **Tagged devices and identity.** Requests from a *tagged* device (for example a shared kiosk) carry no user login,
> so Aperture answers 401. Use a device signed in as a user.

## Verify it works

- [ ] `docker compose exec aperture-ts tailscale status` lists the node as `aperture`.
- [ ] `docker compose exec aperture-ts tailscale serve status` shows `https://aperture.your-tailnet.ts.net` proxying
      to `http://127.0.0.1:8080`.
- [ ] `docker compose exec aperture-ts wget -qO- http://127.0.0.1:8080/api/v1/health` returns `"status":"ok"`.
- [ ] Opening the URL on a tailnet device shows the dashboard, and **Settings** shows your login.
- [ ] From a device **outside** the tailnet the name does not resolve.
- [ ] `docker compose port aperture 8080` prints nothing (no host port).

## Troubleshooting

| Symptom | Fix |
|---|---|
| Aperture exits with "APERTURE_AUTH=tailscale … APERTURE_BIND must be loopback" | Set `APERTURE_BIND=127.0.0.1:8080`. |
| Browser shows a certificate error or the name doesn't resolve | Turn on MagicDNS and HTTPS Certificates in the admin console. The first certificate can take a minute. |
| 401 "unauthorized" | Your login is not in `APERTURE_ALLOWED_USERS`, or the device is tagged. Check the login under **Settings**, or the log line. |
| `aperture-ts` keeps restarting with an auth error | The auth key expired or was single-use and already consumed. Make a new one, then `docker compose up -d aperture-ts`. |
| `/dev/net/tun` missing | Some NAS systems lack it. Set `TS_USERSPACE=true` and remove `devices` and `cap_add`. |
| Health shows `"db":false` | `aperture-ts` must be on TeslaMate's network so `database` resolves. Check `networks:`. |
| Node shows up as `aperture-1` | An old node with the same name exists. Delete it in the admin console, then restart `aperture-ts`. |
