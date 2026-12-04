// The setup helper's data and the pure function that turns answers into a plan.
//
// Nothing here forks the deployment files. The canonical files live in the main repo under
// deploy/compose/ (compose.yml, one compose.<method>.yml overlay, .env.example, teslamate.override.yml).
// The helper only says which of those files to combine and which variables of .env.example to fill in.
// `pnpm check:wizard` checks that every file and variable named here still exists in the main repo.
//
// Placeholders only: the helper never asks for, stores or sends a real value.

import { mainRepoUrl, site } from '@/lib/shared';

export type Vehicles = 'tesla' | 'rivian' | 'both';
export type TeslaMateState = 'existing' | 'new' | 'myteslamate';
export type Hosting = 'docker' | 'railway' | 'unraid';
export type Access = 'tailscale' | 'pangolin' | 'cloudflare';
export type Feature = 'dcfc' | 'ion' | 'eia' | 'ntfy' | 'car';
export type IonProvider = 'anthropic' | 'openai' | 'gemini' | 'local';

export interface Answers {
  vehicles: Vehicles;
  teslaCount: number;
  teslamate: TeslaMateState;
  hosting: Hosting;
  access: Access;
  features: Feature[];
  ion: IonProvider;
}

export const defaultAnswers: Answers = {
  vehicles: 'tesla',
  teslaCount: 1,
  teslamate: 'existing',
  hosting: 'docker',
  access: 'tailscale',
  features: [],
  ion: 'anthropic',
};

/** A choice in one step. `soon` choices are shown but can't be picked. */
export interface Choice<T extends string> {
  id: T;
  title: string;
  text: string;
  soon?: string;
  badge?: string;
}

export const vehicleChoices: Choice<Vehicles>[] = [
  { id: 'tesla', title: 'Tesla', text: 'Read from TeslaMate. Every car on the Tesla account shows up.' },
  {
    id: 'rivian',
    title: 'Rivian',
    text: 'Through RivianMate.',
    soon: 'Coming soon',
  },
  { id: 'both', title: 'Tesla and Rivian', text: 'Both in one dashboard.', soon: 'Coming soon' },
];

export const teslamateChoices: Choice<TeslaMateState>[] = [
  { id: 'existing', title: 'Already running', text: 'TeslaMate runs with Docker Compose and logs your drives.' },
  { id: 'new', title: 'Not yet', text: 'Install TeslaMate first. Aperture reads its database.' },
  {
    id: 'myteslamate',
    title: 'MyTeslaMate (hosted)',
    text: 'No TeslaMate of your own. Aperture keeps its own copy of your data from your MyTeslaMate instance.',
  },
];

export const hostingChoices: Choice<Hosting>[] = [
  {
    id: 'docker',
    title: 'Docker host',
    text: 'A home server, NAS or VPS with Docker Compose. The hardened install: Aperture is offline behind its egress proxy.',
    badge: 'Recommended',
  },
  {
    id: 'railway',
    title: 'Railway',
    text: 'Cloud hosting. Less isolated: Railway has no internal-only network, so only the in-app guard limits egress.',
    badge: 'Preview',
  },
  { id: 'unraid', title: 'Unraid', text: 'A Community Apps template.', soon: 'Coming later' },
];

export function accessChoices(hosting: Hosting): Choice<Access>[] {
  return [
    {
      id: 'tailscale',
      title: 'Tailscale',
      text: 'Private to your tailnet. Nothing is published on the internet.',
      badge: hosting === 'docker' ? 'Most private' : undefined,
      soon:
        hosting === 'railway'
          ? 'Not on Railway: Aperture trusts the sidecar by its fixed address, which Railway does not give'
          : undefined,
    },
    { id: 'pangolin', title: 'Pangolin', text: 'Your own Pangolin server with its single sign-on.' },
    {
      id: 'cloudflare',
      title: 'Cloudflare Access',
      text: 'Cloudflare Tunnel with an Access policy. Aperture checks the Access token on every request.',
      badge: hosting === 'railway' ? 'Recommended on Railway' : undefined,
    },
  ];
}

export interface FeatureInfo {
  id: Feature;
  title: string;
  text: string;
  /** Where to create the key or set the service up. */
  create?: { label: string; href: string };
  /** The docs page for the feature (site-relative). */
  doc: string;
}

export const featureInfo: FeatureInfo[] = [
  {
    id: 'dcfc',
    title: 'DCFC Tracker',
    text: 'Prices for DC fast-charging sessions that have no cost. Needs a Pro key (starts with dcfc_).',
    create: { label: 'dcfctracker.com/developers', href: 'https://dcfctracker.com/developers' },
    doc: '/features/dcfc/',
  },
  {
    id: 'ion',
    title: 'Ion assistant',
    text: 'Ask questions about your driving and charging. Bring your own AI key, or a local model.',
    doc: '/features/ion/',
  },
  {
    id: 'eia',
    title: 'EIA fuel prices',
    text: 'Average US gas prices for the savings vs. gas report. Free key.',
    create: { label: 'eia.gov/opendata', href: 'https://www.eia.gov/opendata/register.php' },
    doc: '/features/fuel-savings/',
  },
  {
    id: 'ntfy',
    title: 'Notifications',
    text: 'Push notifications through your own ntfy server on the internal network. No external key.',
    create: { label: 'ntfy.sh docs', href: 'https://docs.ntfy.sh/install/' },
    doc: '/features/notifications/',
  },
  {
    id: 'car',
    title: 'Car commands',
    text: 'Lock, climate and charge commands through TeslaMateApi, behind a hard kill switch. Off by default.',
    create: { label: 'TeslaMateApi', href: 'https://github.com/tobiasehlert/teslamateapi' },
    doc: '/features/car-commands/',
  },
];

export const ionProviders: { id: IonProvider; title: string; env: string; host?: string; create?: string }[] = [
  {
    id: 'anthropic',
    title: 'Anthropic',
    env: 'APERTURE_ANTHROPIC_API_KEY',
    host: 'api.anthropic.com',
    create: 'https://console.anthropic.com/settings/keys',
  },
  {
    id: 'openai',
    title: 'OpenAI',
    env: 'APERTURE_OPENAI_API_KEY',
    host: 'api.openai.com',
    create: 'https://platform.openai.com/api-keys',
  },
  {
    id: 'gemini',
    title: 'Google Gemini',
    env: 'APERTURE_GEMINI_API_KEY',
    host: 'generativelanguage.googleapis.com',
    create: 'https://aistudio.google.com/apikey',
  },
  { id: 'local', title: 'Local model', env: 'APERTURE_LOCAL_AI_API_KEY' },
];

// ---------------------------------------------------------------------------------- the plan

/** A piece of text: `code` and [label](href) are rendered inline. */
export type Rich = string;

export interface PlanStep {
  title: string;
  text: Rich[];
  code?: { lang: 'sh' | 'dotenv' | 'yaml' | 'text'; value: string };
}

export interface Plan {
  steps: PlanStep[];
  /** The lines to set in .env (copied from .env.example). Placeholders only. */
  env: string;
  /** The compose command, Docker only. */
  command?: string;
  /** Allowlist hosts to keep, Docker only. */
  allowlist: string[];
  /** Short facts for the summary line. */
  summary: string[];
}

const overlay: Record<Access, string> = {
  tailscale: 'compose.tailscale.yml',
  pangolin: 'compose.pangolin.yml',
  cloudflare: 'compose.cloudflare.yml',
};

const accessTitle: Record<Access, string> = { tailscale: 'Tailscale', pangolin: 'Pangolin', cloudflare: 'Cloudflare Access' };

const ghcr = `ghcr.io/${site.owner.toLowerCase()}`;
const repoSlug = `${site.owner}/${site.mainRepo}`;

export function ionProvider(a: Answers) {
  return ionProviders.find((p) => p.id === a.ion) ?? ionProviders[0];
}

export function buildPlan(a: Answers): Plan {
  return a.hosting === 'railway' ? railwayPlan(a) : dockerPlan(a);
}

const myTeslaMateGuide = mainRepoUrl('blob/main/docs/MYTESLAMATE.md');
const myTeslaMateHost = 'your-instance.api.myteslamate.com';

/** The compose files, in order: base, data source (MyTeslaMate), access. */
function composeFiles(a: Answers): string[] {
  return ['compose.yml', ...(a.teslamate === 'myteslamate' ? ['compose.myteslamate.yml'] : []), overlay[a.access]];
}

function vehicleStep(a: Answers): PlanStep | undefined {
  const cars = `${a.teslaCount} ${a.teslaCount === 1 ? 'car' : 'cars'}`;
  if (a.teslamate === 'myteslamate') {
    return {
      title: 'Have your MyTeslaMate endpoint ready',
      text: [
        `In MyTeslaMate, find your instance's **TeslaMate API** endpoint (like \`https://${myTeslaMateHost}\`) and its password. Every car on your MyTeslaMate account${a.teslaCount > 1 ? ` (your ${cars})` : ''} comes across. Guide: [MyTeslaMate](${myTeslaMateGuide}).`,
      ],
    };
  }
  if (a.teslamate === 'new') {
    return {
      title: 'Install TeslaMate first',
      text: [
        `Follow TeslaMate's [Docker install](https://docs.teslamate.org/docs/installation/docker), keep its service names \`database\` and \`mosquitto\`, and sign in to your Tesla account in TeslaMate.`,
        `TeslaMate signs in to one Tesla account, and every car on it (your ${cars}) shows up in TeslaMate and in Aperture. Cars on a second Tesla account need their own TeslaMate.`,
      ],
    };
  }
  if (a.teslaCount > 1) {
    return {
      title: 'Check your cars in TeslaMate',
      text: [
        `Aperture shows every car TeslaMate logs. Make sure all ${cars} appear in TeslaMate. Cars on a second Tesla account need their own TeslaMate.`,
      ],
    };
  }
  return undefined;
}

function dockerEnv(a: Answers): string {
  const lines = [
    '# Set these in aperture/deploy/compose/.env (a copy of .env.example).',
    '# Placeholders only: replace each <...> on your server, never in a repo.',
    'APERTURE_VERSION=<VERSION>                       # from the release notes, without the "v"',
    ...(a.teslamate === 'myteslamate'
      ? []
      : ['TESLAMATE_DB_PASS=<APERTURE_ROLE_PASSWORD>        # openssl rand -hex 24; for the role in TeslaMate\'s database']),
    'APERTURE_ALLOWED_USERS=you@example.com',
    `COMPOSE_FILE=${composeFiles(a).join(':')}`,
    '',
    `# ${accessTitle[a.access]}`,
  ];
  if (a.access === 'tailscale') lines.push('TS_AUTHKEY=<TAILSCALE_AUTH_KEY>');
  if (a.access === 'pangolin')
    lines.push(
      'PANGOLIN_ENDPOINT=https://pangolin.example.com',
      'NEWT_ID=<NEWT_ID>',
      'NEWT_SECRET=<NEWT_SECRET>',
      'APERTURE_PROXY_SECRET=<RANDOM_64_HEX_CHARS>      # openssl rand -hex 32',
      'APERTURE_LOGOUT_URL=https://pangolin.example.com/',
    );
  if (a.access === 'cloudflare')
    lines.push(
      'TUNNEL_TOKEN=<TUNNEL_TOKEN>',
      'APERTURE_CF_TEAM_DOMAIN=your-team.cloudflareaccess.com',
      'APERTURE_CF_AUD=<AUD_TAG>',
    );
  const opt: string[] = [];
  if (a.features.includes('dcfc')) opt.push('APERTURE_DCFC_API_KEY=<DCFC_API_KEY>            # or leave unset and enter it in Settings');
  if (a.features.includes('car'))
    opt.push(
      `APERTURE_IMAGE=${ghcr}/aperture-car-control`,
      'APERTURE_CAR_CONTROL=on',
      'TESLAMATEAPI_URL=http://teslamateapi:8080',
      'TESLAMATEAPI_TOKEN=<TESLAMATEAPI_API_TOKEN>',
    );
  if (opt.length) lines.push('', '# Optional features', ...opt);
  if (allowlistFor(a).length === 0) lines.push('', '# No online feature selected: lock it down', 'APERTURE_ULTRA_SECURE=on');
  return lines.join('\n') + '\n';
}

function allowlistFor(a: Answers): string[] {
  const hosts: string[] = [];
  if (a.features.includes('dcfc')) hosts.push('dcfctracker.com');
  if (a.features.includes('ion')) {
    const h = ionProvider(a).host;
    if (h) hosts.push(h);
  }
  if (a.features.includes('eia')) hosts.push('api.eia.gov');
  if (a.teslamate === 'myteslamate') hosts.push('your-instance.api.myteslamate.com');
  if (a.access === 'cloudflare') hosts.push('your-team.cloudflareaccess.com');
  return hosts;
}

function keySteps(a: Answers, docker: boolean): PlanStep | undefined {
  if (a.features.length === 0) return undefined;
  const where = docker
    ? 'Keys you enter in Settings are encrypted into `state/secrets.age` with the master key and never leave the server.'
    : 'On Railway, add keys as **sealed** service variables on `aperture`. They win over Settings and show as read-only there.';
  const text: Rich[] = [where];
  for (const f of a.features) {
    if (f === 'dcfc')
      text.push(
        docker
          ? '**DCFC Tracker:** create a key at [dcfctracker.com/developers](https://dcfctracker.com/developers), then **Settings → Charging prices**, or `APERTURE_DCFC_API_KEY` in `.env` (already in the block above).'
          : '**DCFC Tracker:** create a key at [dcfctracker.com/developers](https://dcfctracker.com/developers) and set `APERTURE_DCFC_API_KEY`.',
      );
    if (f === 'ion') {
      const p = ionProvider(a);
      const create = p.create ? `create a key at [${new URL(p.create).host}](${p.create}) and set a spend limit there, then ` : 'enter your local server URL in **Settings → Ion → Server URL**, then ';
      text.push(
        docker
          ? `**Ion (${p.title}):** ${create}pick the provider and paste the key in **Settings → Ion**.`
          : `**Ion (${p.title}):** ${create}set \`${p.env}\`${p.id === 'local' ? ' if your server needs a key' : ''}.`,
      );
    }
    if (f === 'eia')
      text.push(
        docker
          ? '**EIA:** register at [eia.gov/opendata](https://www.eia.gov/opendata/register.php), then **Settings → Insights** and turn on EIA fuel prices.'
          : '**EIA:** register at [eia.gov/opendata](https://www.eia.gov/opendata/register.php) and set `APERTURE_EIA_API_KEY`, then turn it on in **Settings → Insights**.',
      );
    if (f === 'ntfy')
      text.push(
        docker
          ? '**Notifications:** run ntfy on `aperture_internal` (see [Notifications](/features/notifications/)), then **Settings → Notifications** and press **Send test**.'
          : '**Notifications:** add an ntfy service to the project and set `APERTURE_NOTIFY_URL` to its `*.railway.internal` address (see [Notifications](/features/notifications/)).',
      );
    if (f === 'car')
      text.push(
        '**Car commands:** run TeslaMateApi next to TeslaMate and read [Car commands](/features/car-commands/) before you switch it on. The kill switch stays off until `APERTURE_CAR_CONTROL=on`.',
      );
  }
  return { title: 'Add your keys', text };
}

function dockerPlan(a: Answers): Plan {
  const command = `docker compose ${composeFiles(a).map((f) => `-f ${f}`).join(' ')} up -d`;
  const mtm = a.teslamate === 'myteslamate';
  const steps: PlanStep[] = [];
  const v = vehicleStep(a);
  if (v) steps.push(v);
  steps.push({
    title: 'Get the files',
    text: [
      `Clone the main repo ${a.teslamate === 'myteslamate' ? 'on your server' : 'next to TeslaMate'}. Everything below happens in [\`deploy/compose/\`](${mainRepoUrl('tree/main/deploy/compose')}), the canonical files: this helper only picks among them.`,
    ],
    code: {
      lang: 'sh',
      value: [
        `git clone https://github.com/${repoSlug}.git aperture`,
        'cd aperture/deploy/compose',
        'cp .env.example .env && chmod 600 .env',
        'cp ../../egress-proxy/allowlist.example.toml allowlist.toml && chmod 644 allowlist.toml',
        'mkdir -p state tiles && sudo chown 65532:65532 state && sudo chmod 700 state',
        '# Master key for encryption at rest. Back it up separately from state/.',
        `mkdir -p secrets && docker run --rm ${ghcr}/aperture:<VERSION> keygen > secrets/master.key`,
        'chmod 600 secrets/master.key && sudo chown 65532:65532 secrets/master.key',
        "# Aperture's own database password: readable by Postgres (999) and Aperture (65532) only",
        'openssl rand -hex 32 > secrets/aperture_db_password',
        'sudo chown 999:65532 secrets/aperture_db_password && chmod 440 secrets/aperture_db_password',
      ].join('\n'),
    },
  });
  steps.push({
    title: 'Fill in .env',
    text: ['Set these lines in `.env`. The full block is under **Generated config** below, ready to copy or download.'],
  });
  const hosts = allowlistFor(a);
  steps.push({
    title: 'Trim the allowlist',
    text: hosts.length
      ? [
          'Delete every host in `allowlist.toml` except these:',
          ...hosts.map((h) => `\`${h}\``),
          a.access === 'cloudflare' ? 'Replace the `*.cloudflareaccess.com` wildcard with your exact team domain.' : '',
          mtm ? `Uncomment \`${myTeslaMateHost}\` and put in your exact instance host (no wildcards).` : '',
        ].filter(Boolean)
      : [
          'You picked no online feature. Keep one entry (the proxy fails closed on an empty list): `APERTURE_ULTRA_SECURE=on` blocks all internet access anyway. See [Ultra Secure Mode](/security/ultra-secure/).',
        ],
  });
  steps.push(accessStepDocker(a, command));
  if (mtm)
    steps.push({
      title: 'Connect MyTeslaMate',
      text: [
        'Open Aperture. It starts without a data source and asks **Where is your TeslaMate?** Choose MyTeslaMate, enter the endpoint and password, test and save. The password is stored encrypted with the master key, and Aperture switches over without a restart.',
      ],
    });
  else
    steps.push({
      title: 'Connect TeslaMate',
      text: [
        'In your **TeslaMate folder**, put `database` and `mosquitto` on `aperture_internal`, create Aperture\'s least-privilege database role with the password from `TESLAMATE_DB_PASS`, and apply it. Using custom network names? See [Install](/getting-started/setup/).',
      ],
      code: {
        lang: 'sh',
        value: [
          'cp /path/to/aperture/deploy/compose/teslamate.override.yml docker-compose.override.yml',
          'docker compose exec -T database psql -U teslamate teslamate \\',
          `  -v pw="'<APERTURE_ROLE_PASSWORD>'" < /path/to/aperture/deploy/sql/aperture-role.sql`,
          'docker compose up -d',
        ].join('\n'),
      },
    });
  const k = keySteps(a, true);
  if (k) steps.push(k);
  steps.push({
    title: 'Check it',
    text: [
      `\`docker compose ps\` shows every service up and \`aperture-egress\` healthy (\`COMPOSE_FILE\` in \`.env\` makes plain \`docker compose\` use all the files).`,
      `Open ${a.access === 'tailscale' ? '`https://aperture.your-tailnet.ts.net`' : '`https://aperture.example.com`'}, sign in, and then [verify your lockdown](/security/verify-lockdown/).`,
    ],
  });
  return {
    steps,
    env: dockerEnv(a),
    command,
    allowlist: hosts,
    summary: [`Tesla × ${a.teslaCount}`, mtm ? 'MyTeslaMate' : 'TeslaMate', 'Docker, hardened', accessTitle[a.access], composeFiles(a).join(' + ')],
  };
}

function accessStepDocker(a: Answers, command: string): PlanStep {
  if (a.access === 'tailscale')
    return {
      title: 'Set up Tailscale and start',
      text: [
        'In the Tailscale admin console turn on **MagicDNS** and **HTTPS Certificates**, then **Settings → Keys → Generate auth key** and put it in `TS_AUTHKEY`. More: [Tailscale](/access/tailscale/).',
      ],
      code: { lang: 'sh', value: command },
    };
  if (a.access === 'pangolin')
    return {
      title: 'Set up Pangolin and start',
      text: [
        'In Pangolin, **Sites → Add site → Newt** and copy the endpoint, ID and secret into `.env`. Start, then create the resource (Platform SSO on, custom header `X-Aperture-Proxy-Secret` with the same secret) as in [Pangolin](/access/pangolin/).',
      ],
      code: { lang: 'sh', value: command },
    };
  return {
    title: 'Set up Cloudflare and start',
    text: [
      'Create the tunnel and the Access application as in [Cloudflare Tunnel + Access](/access/cloudflare/). Put the tunnel token, team domain and the application\'s AUD tag into `.env`.',
    ],
    code: { lang: 'sh', value: command },
  };
}

function railwayEnv(a: Answers): string {
  const mtm = a.teslamate === 'myteslamate';
  const lines = [
    '# Railway: service variables for "aperture" (Variables → Raw Editor).',
    '# Placeholders only. Seal every secret (⋮ → Seal) after you paste the real value.',
    'APERTURE_BIND=[::]:8080',
    '# Railway mounts volumes as root; the image runs as uid 65532 and must write /data/state',
    'RAILWAY_RUN_UID=0',
    '# Aperture\'s own database: the "ApertureDB" PostgreSQL service',
    'APERTURE_DB_HOST=${{ApertureDB.RAILWAY_PRIVATE_DOMAIN}}',
    'APERTURE_DB_NAME=${{ApertureDB.PGDATABASE}}',
    'APERTURE_DB_USER=${{ApertureDB.PGUSER}}',
    'APERTURE_DB_PASS=${{ApertureDB.PGPASSWORD}}',
  ];
  if (mtm)
    lines.push(
      '# Data source: MyTeslaMate (no TeslaMate database or MQTT)',
      'APERTURE_SOURCE=teslamateapi',
      `APERTURE_TMAPI_URL=https://${myTeslaMateHost}`,
      'APERTURE_TMAPI_AUTH=basic',
      'APERTURE_TMAPI_TOKEN=<MYTESLAMATE_API_PASSWORD>',
    );
  else
    lines.push(
      '# TeslaMate\'s database (the "Postgres" service) and broker, through the least-privilege role',
      'DATABASE_HOST=${{Postgres.RAILWAY_PRIVATE_DOMAIN}}',
      'DATABASE_NAME=teslamate',
      'DATABASE_USER=aperture',
      'DATABASE_PASS=<APERTURE_ROLE_PASSWORD>',
      'MQTT_HOST=mosquitto.railway.internal',
    );
  lines.push('APERTURE_ALLOWED_USERS=you@example.com');
  if (a.access === 'cloudflare')
    lines.push('APERTURE_AUTH=cloudflare_access', 'APERTURE_CF_TEAM_DOMAIN=your-team.cloudflareaccess.com', 'APERTURE_CF_AUD=<AUD_TAG>');
  if (a.access === 'pangolin')
    lines.push(
      'APERTURE_AUTH=pangolin',
      '# The same value goes into the Pangolin resource\'s X-Aperture-Proxy-Secret header',
      'APERTURE_PROXY_SECRET=<RANDOM_64_HEX_CHARS>',
      'APERTURE_LOGOUT_URL=https://pangolin.example.com/',
    );
  if (a.features.includes('dcfc')) lines.push('APERTURE_DCFC_API_KEY=<DCFC_API_KEY>');
  if (a.features.includes('ion')) {
    const p = ionProvider(a);
    lines.push(`${p.env}=<${p.env.replace('APERTURE_', '')}>`);
  }
  if (a.features.includes('eia')) lines.push('APERTURE_EIA_API_KEY=<EIA_API_KEY>');
  if (a.features.includes('ntfy')) lines.push('APERTURE_NOTIFY_URL=http://ntfy.railway.internal/aperture');
  if (a.features.includes('car'))
    lines.push('APERTURE_CAR_CONTROL=on', 'TESLAMATEAPI_URL=http://teslamateapi.railway.internal:8080', 'TESLAMATEAPI_TOKEN=<TESLAMATEAPI_API_TOKEN>');
  lines.push('', `# "${a.access === 'cloudflare' ? 'cloudflared' : 'newt'}" service variables`);
  if (a.access === 'cloudflare') lines.push('TUNNEL_TOKEN=<TUNNEL_TOKEN>');
  else lines.push('PANGOLIN_ENDPOINT=https://pangolin.example.com', 'NEWT_ID=<NEWT_ID>', 'NEWT_SECRET=<NEWT_SECRET>');
  return lines.join('\n') + '\n';
}

function railwayPlan(a: Answers): Plan {
  const steps: PlanStep[] = [];
  const connector = a.access === 'cloudflare' ? 'cloudflared' : 'newt';
  const mtm = a.teslamate === 'myteslamate';
  const services = [
    ...(a.teslamate === 'new' ? ['Postgres', 'mosquitto', 'teslamate'] : []),
    'ApertureDB',
    'aperture',
    connector,
  ];
  steps.push({
    title: 'Know the trade-off',
    text: [
      'Railway has no internal-only network, so Aperture keeps an internet route and only its [in-app guard](/security/guard/) limits what it contacts, like the [basic install](/getting-started/basic-install/). For the network-enforced lockdown, use a Docker host.',
    ],
  });
  const v = mtm ? vehicleStep(a) : undefined;
  if (v) steps.push(v);
  steps.push({
    title: a.teslamate === 'new' ? 'Create the project with TeslaMate' : 'Create the project',
    text: [
      'Use the Aperture template when it is published (see [Railway](/getting-started/railway/)). Until then create these services by hand, in one project:',
      `${services.map((s) => `\`${s}\``).join(', ')}. \`Postgres\` and \`ApertureDB\` are Railway PostgreSQL databases. Give no service a public domain.`,
      a.teslamate === 'existing'
        ? 'Your TeslaMate runs elsewhere? Aperture then needs its database and MQTT over a private link (for example the same Pangolin or Cloudflare network). A Docker host next to TeslaMate, or MyTeslaMate, is simpler.'
        : mtm
          ? 'No TeslaMate services: Aperture copies your data from MyTeslaMate into `ApertureDB`.'
          : `TeslaMate signs in to one Tesla account, and every car on it shows up${a.teslaCount > 1 ? ` (your ${a.teslaCount} cars)` : ''}.`,
    ],
  });
  if (!mtm)
    steps.push({
      title: 'Create the database role',
      text: [
        'From your computer, in a clone of the main repo, with the [Railway CLI](https://docs.railway.com/guides/cli). The role script expects TeslaMate\'s database to be called `teslamate`:',
      ],
      code: {
        lang: 'text',
        value: [
          'railway connect Postgres',
          a.teslamate === 'new' ? 'CREATE DATABASE teslamate;   -- once, before TeslaMate starts' : '',
          '\\c teslamate',
          "\\set pw '''<APERTURE_ROLE_PASSWORD>'''",
          '\\i deploy/sql/aperture-role.sql',
        ]
          .filter(Boolean)
          .join('\n'),
      },
    });
  steps.push({
    title: 'Set the variables',
    text: ['Paste the generated block (below) into each service\'s **Variables → Raw Editor**, replace the placeholders, and seal the secrets.'],
  });
  steps.push({
    title: a.access === 'cloudflare' ? 'Point the tunnel at Aperture' : 'Point Pangolin at Aperture',
    text:
      a.access === 'cloudflare'
        ? [
            'In Cloudflare Zero Trust, give the tunnel a public hostname `aperture.example.com` → `http://aperture.railway.internal:8080`, and protect it with an Access application. Details: [Cloudflare](/access/cloudflare/).',
          ]
        : [
            'Create the Pangolin resource with target `http://aperture.railway.internal:8080`, Platform SSO on, and the custom header `X-Aperture-Proxy-Secret` set to the same secret. Details: [Pangolin](/access/pangolin/).',
          ],
  });
  const k = keySteps(a, false);
  if (k) steps.push(k);
  steps.push({
    title: 'Check it',
    text: [
      mtm
        ? 'The `aperture` deploy log shows the auth mode and the MyTeslaMate sync. Open `https://aperture.example.com` and sign in.'
        : 'The `aperture` deploy log shows the auth mode, a database connection and an MQTT subscription. Open `https://aperture.example.com` and sign in.',
    ],
  });
  return {
    steps,
    env: railwayEnv(a),
    allowlist: [],
    summary: [`Tesla × ${a.teslaCount}`, mtm ? 'MyTeslaMate' : 'TeslaMate', 'Railway (preview)', accessTitle[a.access], services.join(' + ')],
  };
}

// ---------------------------------------------------------------------------------- URL hash

const keys: (keyof Answers)[] = ['vehicles', 'teslaCount', 'teslamate', 'hosting', 'access', 'features', 'ion'];

export function encodeAnswers(a: Answers): string {
  const p = new URLSearchParams();
  for (const k of keys) p.set(k, Array.isArray(a[k]) ? (a[k] as string[]).join(',') : String(a[k]));
  return p.toString();
}

/** Parse a hash, keeping only known values (it may come from a shared link). */
export function decodeAnswers(hash: string): Answers {
  const p = new URLSearchParams(hash.replace(/^#/, ''));
  const pick = <T extends string>(v: string | null, ok: readonly T[], d: T): T => (v && ok.includes(v as T) ? (v as T) : d);
  const d = defaultAnswers;
  const hosting = pick(p.get('hosting'), ['docker', 'railway'] as const, d.hosting);
  let access = pick(p.get('access'), ['tailscale', 'pangolin', 'cloudflare'] as const, d.access);
  if (hosting === 'railway' && access === 'tailscale') access = 'cloudflare';
  const n = Number.parseInt(p.get('teslaCount') ?? '', 10);
  return {
    vehicles: 'tesla',
    teslaCount: Number.isFinite(n) ? Math.min(10, Math.max(1, n)) : d.teslaCount,
    teslamate: pick(p.get('teslamate'), ['existing', 'new', 'myteslamate'] as const, d.teslamate),
    hosting,
    access,
    features: (p.get('features') ?? '')
      .split(',')
      .filter((f): f is Feature => (['dcfc', 'ion', 'eia', 'ntfy', 'car'] as string[]).includes(f)),
    ion: pick(p.get('ion'), ['anthropic', 'openai', 'gemini', 'local'] as const, d.ion),
  };
}

/** Every deploy file and .env.example variable the helper names, for scripts/check-wizard.mjs. */
export const referencedFiles = [
  'deploy/compose/compose.yml',
  'deploy/compose/compose.tailscale.yml',
  'deploy/compose/compose.pangolin.yml',
  'deploy/compose/compose.cloudflare.yml',
  'deploy/compose/compose.myteslamate.yml',
  'deploy/compose/teslamate.override.yml',
  'deploy/compose/.env.example',
  'deploy/sql/aperture-role.sql',
  'egress-proxy/allowlist.example.toml',
];
