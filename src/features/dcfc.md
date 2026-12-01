# DCFC Tracker

DC fast-charging sessions often end up with no cost: TeslaMate doesn't know the price, and you have no geofence for a
charger you visited once. Aperture can look the price up with the
[DCFC Tracker API](https://dcfctracker.com/developers) and either **suggest** it or **apply** it for you.

> [!NOTE]
> This is the only feature in the current release that contacts the internet, and only once you add a key. Only the
> backend calls `dcfctracker.com`. Your browser never does.

## Get a key

1. Create an account at [dcfctracker.com](https://dcfctracker.com) and subscribe to the **Pro** plan, which includes
   API access (3 000 requests a day).
2. Open the [developer page](https://dcfctracker.com/developers) and create an API key. It starts with `dcfc_`.
3. Bring your own key: the API's terms require each user to use their own.

## Add the key

Choose **one** way.

**In Settings** (no restart):

1. Open **Settings → Charging prices**.
2. Paste the key and save. Use **Test** to check it and see your remaining quota.

The key is written to `aperture/state/secrets.env` with mode `0600`. The `state/` folder must be writable by uid
`65532` (see [Initial setup](../getting-started/setup.md#2-create-the-state-folder)).

**In the environment:**

```yaml
      - APERTURE_DCFC_API_KEY=${APERTURE_DCFC_API_KEY}
```

An environment key wins over the Settings one and shows as read-only in Settings.

Either way the key is never stored in the database, never returned by the API (only its last four characters) and
never logged.

## Modes

| Mode | What happens | Good for |
|---|---|---|
| **Suggest** (recommended) | A "Recommended: $x.xx, confirm" chip appears on the session, with station, network, distance and price date. You accept or reject it | Checking prices before they count |
| **Auto** | Aperture writes the cost directly and marks it **DCFC**. You can undo it | Hands-off, once you trust the matches |

Also in Settings:

- **Use member rate:** at Tesla Superchargers, use the Tesla vehicle (member) rate.
- **Sync now:** look up new sessions immediately instead of waiting for the next run.

> [!IMPORTANT]
> DCFC Tracker prices are in **USD**. Auto mode is available only when your app currency is USD. With another
> currency, prices are shown as hints only.

## How a price is found

1. Take each finished DC session with no cost and no priced geofence.
2. Search for stations within about 400 m of where the car charged, and keep those within 150 m.
3. Rank them by distance, then by network match with the charger TeslaMate recorded, then by power.
4. Use the station's price **at the time of the session** from its price history, or its current price with
   time-of-use rules evaluated in the station's time zone.
5. Cost = rate × energy (per kWh) or rate × minutes (per minute), plus any session fee, rounded to cents.

## Quota and schedule

- A background job runs every 15 minutes, up to 25 sessions a run, one request at a time.
- Sessions with no price are retried nightly, up to five times.
- Station data is cached for 24 hours.
- The job stops for the day when fewer than 100 requests remain, and honours `Retry-After`.

## Undo

- **Suggest mode:** undo an accepted price from the session. It is cleared only if you haven't changed it since.
- **Auto mode:** same. Your own manual edits are never overwritten.

## Troubleshooting

| Message | Fix |
|---|---|
| `dcfc_invalid_key` | Check the key, or create a new one |
| `dcfc_plan_required` | The key's account needs the Pro plan |
| `dcfc_rate_limited` | Wait until the quota resets. The job resumes on its own |
| `state_not_writable` | `sudo chown 65532:65532 aperture/state` |
| `key_set_via_env` | Remove `APERTURE_DCFC_API_KEY` from the environment to manage the key in Settings |
