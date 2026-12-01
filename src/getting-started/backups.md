# Backups

> [!WARNING]
> **`aperture/state/` holds secrets.** Keys you enter in Settings (DCFC Tracker, notification URL and token, AI
> provider key) are written to `aperture/state/secrets.env` with mode `0600`. Treat every backup of this folder like
> a password manager export.

## What to back up

| What | Where | Holds secrets |
|---|---|---|
| `secrets.env` | `aperture/state/` | **Yes** |
| `.env` | TeslaMate folder | **Yes**: DB passwords, `TS_AUTHKEY`, tunnel tokens, proxy secret |
| Aperture's settings, price suggestions, logs | `aperture` schema in TeslaMate's Postgres | No keys, but location history lives next to it |
| Tailscale node state | `aperture-ts-state` volume | Yes (node key). Optional: you can re-join with a new auth key |
| Map extract | `aperture/tiles/basemap.pmtiles` | No. Easy to download again |

The `aperture` schema lives in TeslaMate's database, so **TeslaMate's normal database backup already includes it**.

## Back up

1. Back up the database the way TeslaMate's docs describe:
   ```sh
   docker compose exec -T database pg_dump -U teslamate teslamate > teslamate.bck
   ```
2. Archive the secrets and encrypt the archive. This example uses [age](https://github.com/FiloSottile/age):
   ```sh
   sudo tar -czf - aperture/state .env | age -r <AGE_PUBLIC_KEY> > aperture-secrets.tar.gz.age
   ```
3. Store both files somewhere private. Never in a git repository, a public bucket or a shared drive.

## Restore

1. Restore TeslaMate's database as its docs describe. The `aperture` schema comes back with it.
2. Restore the secrets:
   ```sh
   age -d -i <AGE_IDENTITY_FILE> aperture-secrets.tar.gz.age | sudo tar -xzf -
   sudo chown -R 65532:65532 aperture/state
   chmod 700 aperture/state && chmod 600 aperture/state/secrets.env
   ```
3. If the `aperture` role does not exist on the new server, create it again with
   [step 3 of Initial setup](setup.md#3-create-a-least-privilege-database-role), using the password from `.env`.
4. Start the stack: `docker compose up -d`.

## Rotating a leaked key

If a backup of `state/` or `.env` may have leaked:

1. Revoke the key at its source (DCFC Tracker dashboard, your AI provider's console, Tailscale admin, Cloudflare
   Zero Trust, Pangolin).
2. Enter the new key in **Settings**, or replace it in `.env` and run `docker compose up -d aperture`.
3. Change the `aperture` database password:
   ```sh
   docker compose exec -T database psql -U teslamate teslamate \
     -c "ALTER ROLE aperture PASSWORD '<NEW_PASSWORD>';"
   ```
