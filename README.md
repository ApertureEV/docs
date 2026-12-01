# Aperture Docs

Documentation for [Aperture](https://github.com/ApertureEV/aperture), a modern,
self-hosted UI for [TeslaMate](https://github.com/teslamate-org/teslamate).

**Read it online:** https://apertureev.github.io/docs/

The site is built with [Fumadocs](https://fumadocs.dev) (Next.js + fumadocs-mdx) as a fully static export, and
published to GitHub Pages by [`.github/workflows/pages.yml`](.github/workflows/pages.yml) on every push to `main`.
Search is static (Orama) and runs in the browser.

## Layout

| Path | What |
|---|---|
| `content/docs/` | The pages, in MDX. Order and sections come from each folder's `meta.json` |
| `site.config.mjs` | **The one place** for the GitHub owner, repo names and `basePath`. Moving to an organization or a custom domain is a one-line change here |
| `components/mdx.tsx` | MDX components: `Callout`, `Steps`, `Tabs`, `ComingSoon`, `RepoLink` |
| `app/global.css` | Theme: light first, pure white / pure black, `#0071E3` accent, system fonts |
| `scripts/check-links.mjs` | Fails CI if any internal link or `#anchor` is broken |

## Build locally

```sh
pnpm install
pnpm dev                 # http://localhost:3000/docs/
pnpm build               # static site in ./out
pnpm check:links         # after a build
```

## Writing pages

- Link to other pages with relative file paths: `[Backups](./backups.mdx#restore)`.
- Link into the main repo with `<RepoLink path="blob/main/docs/API.md">API.md</RepoLink>`, never a hard-coded URL.
- In code blocks and inline code, write `__MAIN_REPO__` (owner/repo), `__OWNER__` or `__GHCR__` (ghcr.io namespace);
  `lib/remark-site.mjs` fills them in from `site.config.mjs` at build time.
- Features that are not released yet start with `<ComingSoon>…</ComingSoon>`.
- Callouts: `<Callout type="warn">…</Callout>` (`info`, `idea`, `warn`, `warning`, `error`).
- Diagrams are ASCII in `text` code blocks, so the site needs nothing at runtime.

## Contributing

1. Enable the secret-scanning hook once per clone:
   ```sh
   brew install gitleaks
   git config core.hooksPath .githooks
   ```
2. Edit pages in `content/docs/`, then run `pnpm build && pnpm check:links`.
3. Open a pull request. CI runs gitleaks, the build and the link check.

> **This repo is public.** Use placeholders only: `aperture.example.com`, `your-tailnet.ts.net`,
> `you@example.com`, `<TS_AUTHKEY>`. Never paste real hostnames, IPs, keys, tokens or VINs.

## License

[MIT](LICENSE), the same as Aperture.
