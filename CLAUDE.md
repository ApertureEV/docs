# Aperture Docs — agent rules

## PUBLIC REPO — secrets are a hard limit
Everything committed here is public and published to GitHub Pages. Never write any of these into a page, example,
screenshot, commit message, PR or issue:
- Tesla access/refresh tokens, TeslaMate `ENCRYPTION_KEY`, DB/MQTT passwords, Tailscale auth keys, API keys
  (DCFC Tracker, AI providers), tunnel tokens, Pangolin/newt secrets
- real hostnames, IPs, domains, tailnet names (`*.ts.net`), emails, VINs, home/work coordinates or addresses,
  or anything that identifies the owner's own server

Use placeholders only: `example.com`, `aperture.example.com`, `your-tailnet.ts.net`, `you@example.com`,
`<TS_AUTHKEY>`, `<TUNNEL_TOKEN>`, car "Demo", VIN `5YJ3E1EA0XF000000`, San Francisco-area coordinates.

Before committing: `git config core.hooksPath .githooks` (gitleaks pre-commit) must be active, and
`gitleaks dir .` must be clean. Never use `--no-verify`.

## Source of truth
The main repo (`Anrew3/Aperture---SelfHosted-TeslaMate-Modern-UI`) and its `docs/API.md` win over these docs.
Features that are not merged yet carry a "Coming in the next release" callout.

## Build
Fumadocs (Next.js static export). `nice -n 10 pnpm install`, then `nice -n 10 pnpm build && pnpm check:links` must
pass. Owner, repo names and `basePath` live only in `site.config.mjs`; link to the main repo with `<RepoLink>`.
Stop any `pnpm dev` or preview server you start.
