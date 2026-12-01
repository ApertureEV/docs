# Secrets handling

Every secret Aperture touches, where it lives, and who can see it.

## The rules

1. **Secrets come from environment variables or `state/secrets.env`.** Never from the database, never from the
   repository.
2. **Environment wins.** A key set in the environment takes precedence and shows as read-only in Settings.
3. **Keys entered in Settings** are written to `$APERTURE_STATE_DIR/secrets.env` (default `/data/state`, mounted from
   `./aperture/state`) with mode `0600`, using atomic writes, and loaded immediately.
4. **Never returned.** The API reports only whether a key is set, where it came from, and its last four characters.
   A notification URL reports only its host, because an ntfy topic is a secret too.
5. **Never logged.** `Debug` output redacts every secret, and HTTP errors are stripped of URLs before logging.

## Where each secret lives

| Secret | Set in | Stored in | Feature |
|---|---|---|---|
| `APERTURE_DB_PASS` (`DATABASE_PASS`) | `.env` | `.env` | Always |
| `MQTT_PASSWORD` | `.env` | `.env` | If MQTT auth is on |
| `TS_AUTHKEY` | `.env` | `.env`, then the Tailscale state volume | Tailscale |
| `APERTURE_PROXY_SECRET` | `.env` and the Pangolin resource | `.env` | Pangolin, `proxy_header` |
| `NEWT_SECRET` | `.env` | `.env` | Pangolin |
| `TUNNEL_TOKEN` | `.env` | `.env` | Cloudflare |
| `APERTURE_PASSWORD_HASH`, `APERTURE_SESSION_SECRET` | `.env` | `.env` | `password` mode |
| DCFC Tracker key | `.env` or Settings | `.env` or `state/secrets.env` | DCFC Tracker |
| Notification URL and token | `.env` or Settings | `.env` or `state/secrets.env` | Notifications *(next release)* |
| AI provider key | `.env` or Settings | `.env` or `state/secrets.env` | Ion *(next release)* |
| MCP client tokens | Settings (shown once) | Only an argon2 hash, in the `aperture` schema | Ion MCP *(next release)* |
| `TESLAMATEAPI_TOKEN` | `.env` | `.env` | Car commands *(next release)* |
| TeslaMate `ENCRYPTION_KEY` | `.env` | `.env`. Aperture never sees it | TeslaMate, TeslaMateApi |

## Checklist

- [ ] `.env` is `chmod 600` and not in any git repository.
- [ ] `aperture/state/` is owned by `65532`, mode `700`, and not in any git repository.
- [ ] Backups of both are encrypted. See [Backups](../getting-started/backups.md).
- [ ] Each key has the smallest scope its provider offers (for example a spend limit on your AI key).
- [ ] You know where to revoke each one. See [Rotating a leaked key](../getting-started/backups.md#rotating-a-leaked-key).

## Writing about your setup

Asking for help in an issue or forum? Replace real values with placeholders before you paste logs or compose files:
`aperture.example.com`, `your-tailnet.ts.net`, `you@example.com`, `<TS_AUTHKEY>`. Aperture's logs never contain
secrets, but compose files and `.env` do.
