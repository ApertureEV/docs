# Security principles

Aperture shows where your car sleeps, where you work and when you are away. It is built around four rules.

## 1. Offline first

The app works with no internet connection at all.

- No CDN fonts, scripts, styles or map tiles. Everything is bundled into the binary.
- The browser only ever talks to Aperture itself (`Content-Security-Policy: default-src 'self'`).
- Maps come from a PMTiles file on your own disk. See [Offline maps](../features/drives-heatmap.md#offline-maps).

## 2. A written egress policy

Aperture contacts the internet only for features you switch on, and only the exact host each feature needs.

| Destination | Why | When |
|---|---|---|
| `dcfctracker.com` | DC fast-charging prices | You set a DCFC Tracker key |
| Your AI provider | Ion, the AI assistant | You enable Ion and set a key |
| `<team>.cloudflareaccess.com` | Cloudflare Access signing keys | `APERTURE_AUTH=cloudflare_access` |

Notifications (ntfy) and TeslaMateApi stay on your private Docker network and never reach the internet. Out of the
box, with no optional feature configured, Aperture makes **no** outbound calls. See the full
[egress policy](../security/egress.md).

## 3. Read-only by default

- The database role can read TeslaMate's tables, but can write only geofences, charge costs and geofence
  assignments: the same fields TeslaMate's own UI edits. It cannot read the encrypted Tesla tokens.
- The default image contains **no code that can command the car**. Car commands need a separate build *and* a
  runtime switch. See [car commands](../features/car-commands.md).
- Ion, the AI assistant, can only **propose** changes. Nothing is written until you press **Apply**.

## 4. No open ports, no second login

Aperture never publishes a host port. You sign in once at the edge (your tailnet, Pangolin SSO or Cloudflare Access)
and Aperture trusts that identity only in ways it can verify. See [Remote access](../access/index.md).
