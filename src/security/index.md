# Security and lockdown

Aperture is safe with its defaults. This section is for when you want to know **exactly** what it can do, and prove
it.

| Page | Answers |
|---|---|
| [Egress policy](egress.md) | Which hosts may Aperture contact, and when? |
| [The in-app guard](guard.md) | How is that policy enforced in code? |
| [Integrity lock and fingerprint](integrity.md) | Is my instance running the configuration I think it is? |
| [Verifying signed images](cosign.md) | Is this image really built from the public source? |
| [Hardened topology](hardened.md) | How do I make Docker enforce the policy too, and test it? |
| [Branch protection for forks](branch-protection.md) | I run my own fork. How do I keep it trustworthy? |
| [Secrets handling](secrets.md) | Where does each key live, and who can see it? |

## Defaults in one list

- No host ports. Reachable only through your chosen edge.
- `default-src 'self'` CSP. The browser talks to Aperture only.
- No outbound connections unless you configure a feature that needs one.
- Database role without access to Tesla tokens, and write access only to geofences and charge costs.
- No car-command code in the default image.
- Non-root, read-only root file system, all capabilities dropped, `no-new-privileges`.
- Mutating API requests need the `X-Aperture: 1` header (CSRF guard).
- Secrets never in the database, never in logs, never returned by the API (only the last four characters).
