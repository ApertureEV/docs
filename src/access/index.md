# Choose your path

Aperture never publishes a host port. You reach it through **one** edge, sign in once there, and land straight on the
dashboard. There is no second Aperture login.

## At a glance

| | [Tailscale](tailscale.md) | [Pangolin](pangolin.md) | [Cloudflare Tunnel + Access](cloudflare.md) |
|---|---|---|---|
| Reachable from | Your tailnet devices only | The internet, behind Pangolin SSO | The internet, behind Cloudflare Access SSO |
| App on each device | Tailscale | None (browser) | None (browser) |
| Who runs the edge | You (`tailscale serve`) | You (a VPS with Pangolin, Gerbil and Traefik) | Cloudflare |
| TLS ends at | Your Tailscale sidecar | Your Pangolin server | Cloudflare's edge (Cloudflare can see the traffic) |
| `APERTURE_AUTH` | `tailscale` | `pangolin` | `cloudflare_access` |
| How Aperture knows who you are | `Tailscale-User-Login` header, loopback only | `Remote-Email` / `Remote-User` from newt's IP **and** a shared secret | A signed RS256 JWT, verified on every request |
| Sign out | Not needed (device-level) | Pangolin dashboard | `/cdn-cgi/access/logout` |
| Outbound calls for sign-in | None | None | Cloudflare's signing keys only |
| Needs a domain | No | Yes | Yes |

All three honour `APERTURE_ALLOWED_USERS` as a second allowlist on top of the edge's own policy.

## Which one should I pick?

- **Just you and your family, with the Tailscale app already on your phones?** Pick **Tailscale**. It is the most
  private: nothing is reachable from the internet at all.
- **Want to open it from any browser, and already run Pangolin?** Pick **Pangolin**. You keep TLS and SSO on a server
  you control.
- **Want browser access without running a VPS?** Pick **Cloudflare**. It is the easiest public option, but Cloudflare
  terminates TLS and can see the traffic.

> [!TIP]
> Not sure? Start with Tailscale. You can switch later by changing `APERTURE_AUTH` and the edge service. Your data
> and settings stay the same.

## Other modes

| `APERTURE_AUTH` | Use it for |
|---|---|
| `proxy_header` | Another SSO proxy (oauth2-proxy, Authelia, authentik). Works like `pangolin` with your own header name. See [Pangolin](pangolin.md#other-sso-proxies) |
| `password` | A single shared password. Needs `APERTURE_PASSWORD_HASH` (argon2id) and `APERTURE_SESSION_SECRET` |
| `none` | Local development only. Refuses to start unless bound to loopback |
