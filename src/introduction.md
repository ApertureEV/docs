# Aperture

**A modern, self-hosted UI for [TeslaMate](https://github.com/teslamate-org/teslamate).**

Aperture sits next to your existing TeslaMate stack and turns its data into a fast, calm dashboard you can open on
your phone or desktop. It is one small container, it runs fully offline, and it is read-only by default.

- **Live dashboard** with state of charge, range, charging, climate, locks, tyre pressures and location.
- **Time to go:** when the charge will finish, and your ETA and arrival charge while navigating.
- **Charging costs**, per session, location and month, with a geofence editor and cost recalculation.
- **Drive statistics** and an **energy heat map** of where your car uses the most energy.
- **Private by design:** no host ports, no CDN, no telemetry. You reach it over Tailscale, Pangolin or Cloudflare
  Access.

## How this book is organised

| Section | Read it when |
|---|---|
| [Overview](overview/what-is-aperture.md) | You want to know what Aperture is and how it is built. |
| [Getting started](getting-started/prerequisites.md) | You are installing Aperture next to TeslaMate. |
| [The Docker network](network/index.md) | You want the full picture: TeslaMate, Aperture, ntfy, TeslaMateApi and an egress proxy in one file. |
| [Remote access](access/index.md) | You are choosing how to reach Aperture from outside your home. |
| [Security and lockdown](security/index.md) | You want to know exactly what Aperture may contact, and how to prove it. |
| [Features](features/dashboard.md) | You want to get the most out of each screen. |
| [Reference](reference/env.md) | You need an environment variable, an endpoint or a quick answer. |

> [!NOTE]
> Pages marked **Coming in the next release** describe features that are finished but still in review in the main
> repository. Names and defaults on those pages may still change before release.

## Links

- Source code: [Anrew3/Aperture---SelfHosted-TeslaMate-Modern-UI](https://github.com/Anrew3/Aperture---SelfHosted-TeslaMate-Modern-UI)
- API contract: [`docs/API.md`](https://github.com/Anrew3/Aperture---SelfHosted-TeslaMate-Modern-UI/blob/main/docs/API.md)
- These docs: [Anrew3/Aperture-Docs](https://github.com/Anrew3/Aperture-Docs)
