# Integrity lock and fingerprint

> [!NOTE]
> **Coming in the next release.** The integrity lock and the health fingerprint are planned for the next release.
> This page describes how they will be used. Exact field names and the release-notes format may still change; the
> page will be updated when the feature ships.

A fingerprint answers one question: **is my instance running the build and the security settings I think it is?**

## What the fingerprint covers

Aperture will report a short fingerprint in its health output. It is derived from things that change what Aperture
is allowed to do, never from secrets:

- the version and build features (for example whether `car-control` is compiled in)
- the auth mode
- the egress allowlist that is active right now, and the tailnet flag
- whether car control is enabled, and the allowed command list

If any of these change, the fingerprint changes.

## The lock

With the lock on, Aperture refuses to start when its fingerprint does not match the one you pinned. A changed
environment variable, a different image or an extra feature then shows up as a failed start, not as a silent change.

## Compare against the release notes

Each release will list the fingerprint of the official image with its default, read-only settings.

1. Read your instance's fingerprint:
   ```sh
   docker compose exec aperture-ts wget -qO- http://127.0.0.1:8080/api/v1/health
   ```
   Look for the fingerprint field in the output (shown here as `<FINGERPRINT>`).
2. Open the release notes for your version on the
   [releases page](https://github.com/Anrew3/Aperture---SelfHosted-TeslaMate-Modern-UI/releases) and find the
   published fingerprint.
3. They should match if you run the default settings. If you changed something on purpose (another auth mode, a
   DCFC key, car control), the fingerprint will differ. Note your own value after each intentional change, and treat
   any **unexpected** change as a reason to investigate.

## Together with signed images

The fingerprint proves the running configuration. A [signed image](cosign.md) proves where the binary came from. Use
both.
