# Egress policy

> [!NOTE]
> **Coming in the next release.** The policy below is enforced in code by the egress guard, which is in review in the
> main repository. Today's release already follows the same rule (DCFC Tracker and Cloudflare keys are its only
> outbound calls), without the connect-time checks.

**Aperture contacts the internet only for features you switch on, and only the exact host each one needs.** Private
services such as ntfy and TeslaMateApi are reachable only on your Docker network.

## The table

| Purpose | Kind | May reach | Active when |
|---|---|---|---|
| DCFC Tracker | external | `https://dcfctracker.com` on 443 | A DCFC Tracker key is configured |
| AI provider (Ion) | external | The selected provider's API host on 443, e.g. `api.anthropic.com` | Ion is enabled and a key is set |
| Cloudflare Access keys | external | `https://<team>.cloudflareaccess.com` on 443 | `APERTURE_AUTH=cloudflare_access` |
| Notifications (ntfy, webhook) | internal | Private addresses on your Docker network | A notification URL is saved |
| TeslaMateApi | internal | Private addresses on your Docker network | Car control is enabled |

With none of these configured, Aperture makes **no** outbound HTTP calls at all. It only talks to `database` and
`mosquitto`.

### External

- HTTPS only, port 443 only, exact host match. No IP literals.
- The host must resolve to a **public** address. A DNS answer pointing into your LAN is refused.
- If `APERTURE_EGRESS_PROXY` is set, external calls go only through that proxy.

### Internal

Internal clients may reach only private addresses:

- `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`
- IPv6 unique-local `fd00::/8`

Docker service names like `ntfy` or `teslamateapi` resolve to these, so `http://ntfy/<topic>` works. A public
address is refused when you save the URL (`400 egress_blocked`) and again when connecting.

### Always refused

For every client, external or internal:

- loopback (`127.0.0.0/8`, `::1`)
- link-local (`169.254.0.0/16`, `fe80::/10`)
- cloud metadata endpoints (`169.254.169.254`, `fd00:ec2::254` and Alibaba Cloud's)
- multicast and broadcast
- `0.0.0.0` and `::`
- other reserved ranges

IPv4-mapped IPv6 addresses are judged by their IPv4 part, so `::ffff:10.0.0.1` counts as private.

## The tailnet flag

Tailscale addresses (`100.64.0.0/10`) are **not** private by the rules above. If your ntfy server runs on another
machine in your tailnet, allow internal clients to reach tailnet addresses:

```yaml
      - APERTURE_EGRESS_ALLOW_TAILNET=1
```

| Variable | Default | Effect |
|---|---|---|
| `APERTURE_EGRESS_ALLOW_TAILNET` | `0` | `1` lets **internal** clients reach `100.64.0.0/10`. External clients are unaffected |
| `APERTURE_EGRESS_PROXY` | unset | `http://` or `https://` forward proxy, used only by external clients. Never loopback or metadata |

An invalid value stops Aperture at startup.

## See it on your instance

At startup Aperture logs one line:

```text
egress: external=[dcfctracker.com] internal=[] tailnet=off
```

The health endpoint reports the same:

```sh
docker compose exec aperture-ts wget -qO- http://127.0.0.1:8080/api/v1/health
```

```json
{
  "status": "ok",
  "egress": { "external": ["dcfctracker.com"], "internal_allowed": true, "internal": [], "tailnet": false }
}
```

## What this does not cover

- **The browser.** It never leaves Aperture's origin anyway: the CSP is `default-src 'self'`.
- **Other containers.** TeslaMate, TeslaMateApi and the Tailscale sidecar reach the internet on their own. Use the
  [hardened topology](hardened.md) to make Docker enforce who can go where.
