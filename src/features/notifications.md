# Notifications

> [!NOTE]
> **Coming in the next release.** Notifications are finished and in review in the main repository. Names and
> defaults may still change before release.

Aperture can tell you when something happens to your car. It sends each notification **from the backend to a service
on your private Docker network**, such as a self-hosted [ntfy](https://ntfy.sh) server. It never sends notifications
to the public internet.

## Events

| Event | Fires when |
|---|---|
| Charge complete | A charge reaches its limit |
| Plugged in, not charging | The cable is connected but no charge starts |
| Unplugged below | The car is unplugged below a level you choose (default 50 %) |
| Sentry triggered | Sentry Mode shows an alert on the screen |
| Update available | A software update is ready to install |

Each event fires once per occurrence, with a 10-minute cooldown. After a restart, the first state Aperture sees only
sets the baseline, so you don't get a burst of old news.

> [!NOTE]
> **Sentry triggered** is a heuristic. TeslaMate has no alarm topic, so Aperture watches for the centre display
> switching to the Sentry alert while Sentry Mode is on.

## Set up ntfy on the internal network

This uses the `ntfy` and `ntfy-ts` services from [One compose file](../network/index.md). Aperture reaches ntfy as
`http://ntfy` on the `backend` network; your phone reaches it over your tailnet at
`https://ntfy.your-tailnet.ts.net`.

1. **Start ntfy:**
   ```sh
   mkdir -p ntfy
   # save ntfy/serve.json from the compose page, then:
   docker compose up -d ntfy-ts ntfy
   ```
2. **Pick a hard-to-guess topic name:**
   ```sh
   echo "aperture-$(openssl rand -hex 8)"
   ```
3. **Create a user for Aperture** that may only publish to that topic:
   ```sh
   docker compose exec ntfy ntfy user add aperture
   docker compose exec ntfy ntfy access aperture <TOPIC> write-only
   docker compose exec ntfy ntfy token add aperture
   ```
   The last command prints an access token. Keep it for step 5.
4. **Create a user for your phone** that may only read it:
   ```sh
   docker compose exec ntfy ntfy user add phone
   docker compose exec ntfy ntfy access phone <TOPIC> read-only
   ```
5. **Give Aperture the URL and token.** Either in **Settings → Notifications**, or in `.env` and compose:
   ```sh
   echo 'APERTURE_NOTIFY_TOKEN=<NTFY_ACCESS_TOKEN>' >> .env
   ```
   ```yaml
         - APERTURE_NOTIFY_URL=http://ntfy/<TOPIC>
         - APERTURE_NOTIFY_TOKEN=${APERTURE_NOTIFY_TOKEN}
   ```
6. **Subscribe on your phone.** Install the ntfy app, add the server `https://ntfy.your-tailnet.ts.net`, sign in as
   `phone`, and subscribe to `<TOPIC>`.
7. In **Settings → Notifications**, turn notifications on, pick the events, and press **Send test**.

> [!TIP]
> The topic name is part of the secret. Aperture never returns the URL's path from its API, only the host.

## Webhooks

Choose **Webhook** as the provider to send a JSON `POST` to any service on your Docker network instead, for example
Home Assistant or Node-RED: `http://homeassistant:8123/api/webhook/<WEBHOOK_ID>`.

## What is allowed

| URL | Allowed |
|---|---|
| `http://ntfy/<topic>`, `http://ntfy:80/<topic>` | Yes: a Docker service name |
| `http://ntfy.home.arpa/<topic>`, `.internal`, `.local`, `.lan` | Yes, if it resolves to a private address |
| `http://192.168.1.20/<topic>`, `http://10.0.0.5/<topic>` | Yes: a private address |
| `http://100.x.y.z/<topic>` (a tailnet machine) | Only with `APERTURE_EGRESS_ALLOW_TAILNET=1` |
| `https://ntfy.sh/<topic>` or any public host | **No**: `400 egress_blocked` |
| `http://127.0.0.1/…`, `http://169.254.169.254/…` | **No**, never |

The URL is checked when you save it and again on every connection. Delivery uses no redirects, no proxy and short
timeouts. See [Egress policy](../security/egress.md).

## Troubleshooting

| Symptom | Fix |
|---|---|
| `egress_blocked` on save | Use the service name (`http://ntfy/...`), not the public or tailnet URL. |
| Test fails with 401 or 403 | The token is wrong or the `aperture` user lacks `write-only` access to the topic. |
| Test succeeds, phone gets nothing | The phone user lacks read access, or the app is subscribed on the wrong server. |
| iPhone gets notifications only when the app is open | Self-hosted ntfy needs an upstream server for instant iOS push. See ntfy's docs on `upstream-base-url`. This is ntfy's own traffic, not Aperture's. |
