# Summary

[Introduction](introduction.md)

# Overview

- [What Aperture is](overview/what-is-aperture.md)
- [Architecture](overview/architecture.md)
- [Security principles](overview/principles.md)

# Getting started

- [Prerequisites](getting-started/prerequisites.md)
- [Initial setup](getting-started/setup.md)
- [Upgrading](getting-started/upgrading.md)
- [Backups](getting-started/backups.md)

# The Docker network

- [One compose file, explained](network/index.md)
  - [Who talks to whom](network/connections.md)
  - [Environment per service](network/environment.md)
  - [TeslaMateApi and the kill switch](network/teslamateapi.md)

# Remote access

- [Choose your path](access/index.md)
  - [Tailscale](access/tailscale.md)
  - [Pangolin](access/pangolin.md)
  - [Cloudflare Tunnel + Access](access/cloudflare.md)

# Security and lockdown

- [Overview](security/index.md)
  - [Egress policy](security/egress.md)
  - [The in-app guard](security/guard.md)
  - [Integrity lock and fingerprint](security/integrity.md)
  - [Verifying signed images](security/cosign.md)
  - [Hardened topology](security/hardened.md)
  - [Branch protection for forks](security/branch-protection.md)
  - [Secrets handling](security/secrets.md)

# Features

- [Dashboard and Time to go](features/dashboard.md)
- [Drives and the heat map](features/drives-heatmap.md)
- [Charging costs and geofences](features/charging.md)
- [DCFC Tracker](features/dcfc.md)
- [Insights](features/insights.md)
- [Notifications](features/notifications.md)
- [Car commands](features/car-commands.md)
- [Ion, the AI assistant](features/ion.md)

# Reference

- [Environment variables](reference/env.md)
- [API overview](reference/api.md)
- [FAQ](reference/faq.md)
