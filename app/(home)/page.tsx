import Link from 'next/link';
import { mainRepoUrl } from '@/lib/shared';

const sections = [
  { href: '/docs/getting-started/setup', title: 'Initial setup', text: 'Add Aperture next to TeslaMate in about ten minutes.' },
  { href: '/docs/network', title: 'The Docker network', text: 'TeslaMate, Aperture, ntfy, TeslaMateApi and an egress proxy in one file.' },
  { href: '/docs/access', title: 'Remote access', text: 'Tailscale, Pangolin or Cloudflare Tunnel + Access.' },
  { href: '/docs/security', title: 'Security and lockdown', text: 'What Aperture may contact, and how to prove it.' },
];

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 py-20 sm:px-6 sm:py-28">
      <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">Aperture</h1>
      <p className="mt-4 max-w-2xl text-lg text-fd-muted-foreground sm:text-xl">
        A modern, self-hosted UI for TeslaMate. One small container, fully offline, read-only by default.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/docs"
          className="rounded-full bg-fd-primary px-5 py-2.5 text-sm font-medium text-fd-primary-foreground hover:opacity-90"
        >
          Read the docs
        </Link>
        <a
          href={mainRepoUrl()}
          className="rounded-full border border-fd-border px-5 py-2.5 text-sm font-medium hover:bg-fd-accent"
        >
          Source on GitHub
        </a>
      </div>
      <div className="mt-16 grid gap-3 sm:grid-cols-2">
        {sections.map((s) => (
          <Link key={s.href} href={s.href} className="rounded-2xl bg-fd-card p-5 transition-colors hover:bg-fd-accent">
            <h2 className="font-medium">{s.title}</h2>
            <p className="mt-1 text-sm text-fd-muted-foreground">{s.text}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
