# FAQ

### Does Aperture replace TeslaMate?

No. TeslaMate keeps logging your car. Aperture is a second front end that reads the same database and MQTT broker.
You can keep using TeslaMate's UI and Grafana side by side.

### Does Aperture need my Tesla account or tokens?

No. It never logs in to Tesla, and its database role can't read TeslaMate's `tokens` table. Only the optional
TeslaMateApi (for [car commands](../features/car-commands.md)) uses your Tesla token, and Aperture talks to it with
its own separate token.

### Does it phone home?

No telemetry, no update checks, no CDN. With no optional feature configured, Aperture makes no outbound calls at all.
See the [egress policy](../security/egress.md).

### Can it control my car?

Not by default. The default image has no command code. See [Car commands](../features/car-commands.md).

### Does it work without internet?

Yes, fully. Maps need a [local PMTiles file](../features/drives-heatmap.md#offline-maps) for street detail; without
one, they still draw routes and hexagons. DCFC Tracker prices and cloud AI providers need the internet, by nature.

### Can I run it on a Raspberry Pi or NAS?

Yes, anywhere TeslaMate runs. Building the image on a small device is slow. Build on another machine and copy it, or
use a published image when they are available.

### Can I publish a port instead of using Tailscale or a proxy?

Not recommended. Aperture shows where your car is. If you want LAN-only access, use `APERTURE_AUTH=password` with
`APERTURE_PASSWORD_HASH` and `APERTURE_SESSION_SECRET`, bind it to your LAN address, and never forward the port on
your router.

### Several cars? Several users?

Several cars, yes: switch between them in the header. Several users, yes: everyone signs in through your edge and
must be in `APERTURE_ALLOWED_USERS` if you set it. All signed-in users see all cars.

### Miles and Fahrenheit?

Aperture follows TeslaMate's unit settings. Change them in TeslaMate's settings and reload Aperture.

### A page shows an error after a TeslaMate upgrade

New tables may need a grant. Run the re-grant command in [Upgrading](../getting-started/upgrading.md#re-applying-database-grants),
then reload. If it persists, open an issue with the health output (it contains no secrets).

### The dashboard doesn't update live

- Check `MQTT_HOST` and, if needed, `MQTT_USERNAME`/`MQTT_PASSWORD` and `MQTT_NAMESPACE`.
- `GET /api/v1/health` should show `"mqtt": true`.
- Behind a proxy, make sure responses aren't buffered. Aperture sends `X-Accel-Buffering: no` and a keep-alive every
  15 s.

### Settings says the state folder isn't writable

```sh
sudo chown 65532:65532 aperture/state
```

### Where do I report a security issue?

Privately. Use **Report a vulnerability** on the main repository's **Security** tab if it is available, or contact the
maintainer through GitHub without details first. Please don't open a public issue.
