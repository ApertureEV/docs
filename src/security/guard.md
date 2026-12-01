# The in-app guard

> [!NOTE]
> **Coming in the next release.** The guard is in review in the main repository (`backend/src/egress.rs`).

The [egress policy](egress.md) is not a convention. It is enforced in one module that every outbound HTTP request
must go through.

## One way to build a client

There are exactly three constructors:

- `egress::external(Purpose)` for DCFC Tracker and the AI provider
- `egress::cloudflare_jwks(team)` for Cloudflare Access keys
- `egress::internal(Purpose)` for ntfy, webhooks and TeslaMateApi

`backend/clippy.toml` forbids `reqwest::Client::new`, `Client::builder`, `ClientBuilder::new` and `reqwest::get`
everywhere else, and the crate turns that lint into a build error. A contributor cannot add a new outbound call
without going through the guard.

## Layers of checks

| Check | When | Stops |
|---|---|---|
| URL check | Before every request | Wrong scheme or port, wrong host (external), forbidden IP literals |
| Own DNS resolver | When connecting | Names that resolve to forbidden addresses, including DNS rebinding |
| No redirects | On every response | A `302` to somewhere else is returned, never followed |
| No proxy from env | Always | `HTTP_PROXY`, `HTTPS_PROXY`, `ALL_PROXY` are ignored |
| Timeouts | Every request | 5 s to connect, plus per-purpose read and total limits |
| Size caps | Reading a body | 4 MiB for JSON by default, 256 KiB for Cloudflare keys |
| Save-time check | Saving a ntfy, webhook or TeslaMateApi URL | Public URLs, with `400 egress_blocked` |

The resolver check matters most. A name that pointed at an allowed address when you saved it, and at
`169.254.169.254` later, still can't be reached.

## The error you may see

If you paste a public ntfy URL into Settings:

```json
{ "error": { "code": "egress_blocked",
  "message": "Notifications can only be sent to services on your private Docker network (e.g. http://ntfy:80/topic)" } }
```

Use your ntfy container's service name instead. See [Notifications](../features/notifications.md).

## Tests

The guard has unit tests for the IP tables, the external allowlist, DNS rebinding with a fake resolver, blocked
connections, redirects and body caps. Tests reach their mock servers on loopback through a switch that exists only in
debug builds, so the release image can never reach loopback.
