# Who talks to whom

Every arrow in the [network diagram](index.md#the-network-diagram), in one table. If a connection is not listed
here, it should not happen.

| From | To | Port | Network | Why |
|---|---|---|---|---|
| teslamate | Tesla's API | 443 | `default` | Logging, as always |
| teslamate | database | 5432 | `backend` | Writes drives, charges, positions |
| teslamate | mosquitto | 1883 | `backend` | Publishes live state |
| grafana | database | 5432 | `backend` | TeslaMate's dashboards |
| **aperture** | database | 5432 | `backend` | Reads data with the `aperture` role; writes geofences and costs |
| **aperture** | mosquitto | 1883 | `backend` | Subscribes to `teslamate/cars/+/#` |
| **aperture** | ntfy | 80 | `backend` | Sends notifications. Private addresses only |
| **aperture** | teslamateapi | 8080 | `backend` | Car commands, only when car control is enabled |
| **aperture** | egress-proxy | 3128 | `backend` | HTTPS `CONNECT` to allowlisted hosts |
| egress-proxy | DCFC Tracker, AI provider, Cloudflare keys | 443 | `egress` | Only for features you switched on |
| teslamateapi | database, mosquitto | 5432, 1883 | `backend` | Reads car IDs and Tesla tokens |
| teslamateapi | Tesla's API | 443 | `default` | Sends the command to the car |
| aperture-ts / ntfy-ts | Tailscale coordination and relays | 443, 41641/udp | `default` | Joins your tailnet |
| your phone | aperture-ts | 443 | tailnet | Opens the UI |
| your phone | ntfy-ts | 443 | tailnet | Receives push notifications |

## The `internal: true` network

```yaml
networks:
  backend:
    internal: true
```

Docker creates `backend` without a gateway to the outside world. Containers on it can reach each other by service
name, but packets to any other address have nowhere to go. A container that is **only** on `backend` cannot reach
the internet, even if its software tries.

Things to know:

- **Ports don't publish from an internal-only container.** A container that should be reachable from the host
  (TeslaMate on 4000, Grafana on 3000) must also be on a normal network. That is why both are on `default` too.
- **DNS still works** inside the network, so `http://ntfy/...` and `database:5432` resolve.
- **A container on two networks** can reach both. Attach the second network only where the service truly needs the
  internet: TeslaMate, TeslaMateApi, the Tailscale sidecars and the proxy.

## Why each service sits where it does

- **database, mosquitto:** `backend` only. They hold your location history and have no reason to go online.
- **ntfy:** reached by Aperture on `backend` under the alias `ntfy`. Its own sidecar (`ntfy-ts`) puts it on your
  tailnet so your phone can subscribe. Aperture never sends notifications to a public address.
- **teslamateapi:** on `backend` so Aperture can reach it, and on `default` because commands go to Tesla. It
  publishes no port, so nothing outside Docker can call it.
- **egress-proxy:** the only service on `egress`. It turns Aperture's "allowlisted hosts only" rule into a network
  fact you can test. See [proof-it-works commands](../security/hardened.md#prove-it-works).

## Check it yourself

List each network and its members:

```sh
for n in $(docker network ls --format '{{.Name}}' | grep -E '_(default|backend|egress)$'); do
  echo "== $n"; docker network inspect -f '{{range .Containers}}{{.Name}} {{end}}' "$n"
done
```

Confirm `backend` is internal:

```sh
docker network inspect -f '{{.Internal}}' "$(docker network ls -q -f name=_backend)"
# true
```
