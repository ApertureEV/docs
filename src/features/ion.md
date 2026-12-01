# Ion, the AI assistant

> [!NOTE]
> **Coming in the next release.** Ion is in review in the main repository (earlier previews called it
> "Ask Aperture"). The first version supports Anthropic; OpenAI, Google Gemini and local models are being added.
> Names, defaults and environment variables may still change before release.

Ion answers questions about your car in plain language, and can **propose** changes, such as a missing charge cost or
a new geofence, that you review and apply yourself.

> *"How much did charging cost me last month compared with October?"*
> *"Why was Tuesday's commute so inefficient?"*
> *"Make a geofence for the charger I used on Saturday and set it to $0.45 per kWh."*

Ion is **off** until you turn it on and add a key.

## Providers

| Provider | Where it runs | Egress |
|---|---|---|
| Anthropic (Claude) | Anthropic's API | `api.anthropic.com` |
| OpenAI | OpenAI's API | the OpenAI API host *(planned)* |
| Google Gemini | Google's API | the Gemini API host *(planned)* |
| Local model | A server on your own network, such as an OpenAI-compatible endpoint | none: private network only *(planned)* |

Only the provider you **select** is added to the [egress policy](../security/egress.md). If you use the
[egress proxy](../security/hardened.md), add that host to `squid.conf` too.

> [!TIP]
> A local model keeps every question and answer on your own hardware.

## Set it up

1. Get an API key from your provider's console. Set a **spend limit** there too.
2. Open **Settings → Ion**.
3. Pick the provider and model, paste the key and save. The key goes to `aperture/state/secrets.env` (mode `0600`),
   never to the database or logs. Only its last four characters are shown.
4. Set a **monthly spend cap**.
5. Turn Ion on.

Prefer the environment? For Anthropic:

```yaml
      - APERTURE_ANTHROPIC_API_KEY=${APERTURE_ANTHROPIC_API_KEY}
```

An environment key wins over Settings and shows as read-only there.

## Spend cap

| Setting | Default | Notes |
|---|---|---|
| Monthly cap | $10 | 0–1000 USD. `0` blocks every call |
| Effort | medium | low / medium / high |

Aperture prices each call from the token counts the provider returns, including cache reads and writes. It checks the
month-to-date total **before every call** and stops with `spend_cap_reached` when the cap is reached. Settings shows
the month's spend, requests and tokens.

Each answer is limited to 12 model calls, so a runaway tool loop can't burn your budget.

## Proposals: nothing changes until you press Apply

Ion's tools are split in two:

- **Read tools** look things up: live state, drives, charges, statistics, the heat map, geofences, DCFC suggestions,
  period comparisons and drive efficiency.
- **Proposal tools** write **nothing**. They create a proposal card in the chat.

| Proposal | What Apply does | Undo |
|---|---|---|
| Set a charge cost | Writes the cost to one session | Yes |
| Create, update or delete a geofence | Same as the geofence editor | Yes (a deleted geofence comes back with a new ID) |
| Accept a DCFC suggestion | Same as accepting it on the session | Yes |
| Departure plan | Saves the plan | Yes |
| Car command | Sends it, after the normal confirmation | Only when car control is on |

Each card shows a **before → after** diff and Ion's reason. Then:

1. Press **Apply** to make the change, or **Dismiss**.
2. Apply checks that the target still matches **before**. If something changed meanwhile, you get `proposal_stale`
   and nothing is written.
3. Applied changes can be **undone** from the card.

Pending proposals expire after 7 days. Every propose, apply, undo and dismiss is written to an audit log, which you can
see in **Settings → Ion**.

## Privacy

What Ion sends to a cloud provider is your question plus the results of the tools it calls. By default those results
are coarsened:

| Data | Default | With "Share precise locations" |
|---|---|---|
| Coordinates | Rounded to 0.01° (about 1 km) | Exact |
| Addresses | City only | Full |
| Heat map | H3 resolution 7 at most | Any |
| VIN, full drive paths | Never sent | Never sent |

Your Tesla tokens are never available to Ion: Aperture itself can't read them.

## MCP server

Aperture can expose the same tools to other AI clients through the
[Model Context Protocol](https://modelcontextprotocol.io) at `/mcp`. Write tools still only create proposals, which you
apply in Aperture's UI.

1. In **Settings → Ion**, turn on **MCP server**. It doesn't need a provider key.
2. Under **MCP clients**, add a client, for example `laptop`. Copy the token (it starts with `apmcp_`). It is shown
   **once**; only a hash is stored.
3. Add the server to your client. For Claude Code:
   ```sh
   claude mcp add --transport http aperture https://aperture.your-tailnet.ts.net/mcp \
     --header "Authorization: Bearer <APERTURE_MCP_TOKEN>"
   ```
4. Ask your client something about your car. Proposals appear in Aperture under **Ion → Proposals**, labelled with
   the client's name.

Revoke a client in Settings at any time. Its token stops working immediately.

**Access rules for `/mcp`:**

- Your normal edge still applies first. Over Tailscale that means the MCP client must run on a tailnet device.
  Behind Cloudflare Access or Pangolin, the client must also pass the proxy's sign-in, which most MCP clients can't
  do, so **Tailscale is the simplest path for MCP**.
- Requests need the bearer token. Requests that carry a browser `Origin` header are refused.
- `/mcp` answers 404 while the MCP server is off.

### Claude skill

The main repository will ship a Claude skill (`integrations/claude-skill/aperture/`) that teaches Claude how to use
Aperture's tools well: which tool answers which question, and how to phrase proposals. To install it in Claude Code,
copy the folder into your skills directory:

```sh
mkdir -p ~/.claude/skills
cp -R aperture/integrations/claude-skill/aperture ~/.claude/skills/
```

## Troubleshooting

| Code | Fix |
|---|---|
| `ai_disabled` | Turn Ion on in Settings |
| `ai_not_configured` | Add a provider key |
| `ai_invalid_key` | Check or replace the key |
| `spend_cap_reached` | Raise the cap, or wait for next month (UTC) |
| `ai_rate_limited` | The provider is throttling you. Try again shortly |
| `refusal` | The model declined. Rephrase the question |
| `mcp_disabled` (404) | Turn on the MCP server |
| 401 on `/mcp` | Wrong, revoked or missing bearer token |
