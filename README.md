# Aperture Docs

Documentation for [Aperture](https://github.com/Anrew3/Aperture---SelfHosted-TeslaMate-Modern-UI), a modern,
self-hosted UI for [TeslaMate](https://github.com/teslamate-org/teslamate).

**Read it online:** https://anrew3.github.io/Aperture-Docs/

The book is written in Markdown under [`src/`](src/) and built with [mdBook](https://rust-lang.github.io/mdBook/).
Every push to `main` is built and published to GitHub Pages by [`.github/workflows/pages.yml`](.github/workflows/pages.yml).

## Build locally

```sh
brew install mdbook          # or: cargo install mdbook
mdbook serve --open          # live preview at http://localhost:3000
mdbook build                 # static site in ./book
```

## Contributing

1. Enable the secret-scanning hook once per clone:
   ```sh
   brew install gitleaks
   git config core.hooksPath .githooks
   ```
2. Edit the pages in `src/` and add new ones to `src/SUMMARY.md`.
3. Run `mdbook build` and check there are no warnings.
4. Open a pull request.

> **This repo is public.** Use placeholders only: `aperture.example.com`, `your-tailnet.ts.net`,
> `you@example.com`, `<TS_AUTHKEY>`. Never paste real hostnames, IPs, keys, tokens or VINs. CI runs gitleaks on
> every push and pull request.

## License

[MIT](LICENSE), the same as Aperture.
