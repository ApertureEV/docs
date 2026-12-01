# Upgrading

Aperture is stateless apart from its `state/` folder and its own `aperture` schema in Postgres. Upgrades are a pull
and a rebuild.

## Upgrade Aperture

1. Read the release notes on the
   [releases page](https://github.com/Anrew3/Aperture---SelfHosted-TeslaMate-Modern-UI/releases). Look for
   **new database grants**, **new environment variables** and **changed defaults**.
2. Pull the new code:
   ```sh
   cd /path/to/teslamate/aperture
   git pull --ff-only
   cd ..
   ```
3. If the release notes say the role changed, re-apply the grants (see below).
4. Rebuild and restart:
   ```sh
   docker compose up -d --build aperture
   ```
5. Check health and the version:
   ```sh
   docker compose exec aperture-ts wget -qO- http://127.0.0.1:8080/api/v1/health
   ```

Aperture creates or updates its own tables in the `aperture` schema on start. It never changes TeslaMate's schema.

### Re-applying database grants

`aperture-role.sql` creates the role, so running it again fails at `CREATE ROLE`. When a release adds a grant, the
release notes list the exact `GRANT` statement. Run it as the TeslaMate owner:

```sh
docker compose exec -T database psql -U teslamate teslamate \
  -c 'GRANT SELECT ON ALL TABLES IN SCHEMA public TO aperture; REVOKE ALL ON TABLE public.tokens FROM aperture;'
```

> [!TIP]
> TeslaMate migrations can add new tables. The command above re-grants read access to them and keeps `tokens`
> revoked. It is safe to run after any TeslaMate upgrade.

## Upgrading TeslaMate

Upgrade TeslaMate as usual. Aperture uses only long-stable columns, and `GET /api/v1/health` reports TeslaMate's
migration version as `teslamate_schema_version`, so you can see which schema Aperture is reading. If a page shows an
error after a TeslaMate upgrade, run the grant command above, then check the
[FAQ](../reference/faq.md).

## Rolling back

```sh
cd aperture && git checkout <previous-tag> && cd ..
docker compose up -d --build aperture
```

Aperture's schema changes are additive, so an older version keeps working with a newer `aperture` schema.

## Pinned images

If you use a published image instead of `build: ./aperture`, pin a version tag or digest rather than `latest`, and
[verify its signature](../security/cosign.md) before you switch.
