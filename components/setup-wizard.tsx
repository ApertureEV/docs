'use client';
import Link from 'next/link';
import { Fragment, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  Bell,
  Check,
  Cloud,
  Copy,
  Download,
  EvStation,
  Flash,
  Key,
  Link as LinkIcon,
  Lock,
  Minus,
  NavArrowLeft,
  NavArrowRight,
  Plus,
  Refresh,
  Server,
  Sparks,
} from 'iconoir-react';
import {
  accessChoices,
  buildPlan,
  decodeAnswers,
  defaultAnswers,
  encodeAnswers,
  featureInfo,
  hostingChoices,
  ionProviders,
  teslamateChoices,
  vehicleChoices,
  type Answers,
  type Choice,
  type Feature,
} from '@/lib/setup-wizard';
import { cn } from '@/lib/cn';
import { mainRepoUrl, railwayTemplateUrl } from '@/lib/shared';

/**
 * The setup helper. Runs entirely in the browser: it asks a few questions and prints the steps and the
 * config for the canonical files in the main repo's deploy/compose/. Answers live in React state and the
 * URL hash (so a link can be shared); nothing is sent anywhere and no real value is ever asked for.
 */

const STEPS = ['Vehicles', 'TeslaMate', 'Hosting', 'Access', 'Keys', 'Your setup'] as const;

const featureIcon: Record<Feature, ReactNode> = {
  dcfc: <EvStation className="size-5" />,
  ion: <Sparks className="size-5" />,
  eia: <Flash className="size-5" />,
  ntfy: <Bell className="size-5" />,
  car: <Key className="size-5" />,
};

export function SetupWizard() {
  const [answers, setAnswers] = useState<Answers>(defaultAnswers);
  const [step, setStep] = useState(0);
  const [ready, setReady] = useState(false);

  // Restore from the hash once (a shared link), then keep the hash in sync. replaceState: no history spam.
  useEffect(() => {
    const h = window.location.hash;
    if (h.length > 1) {
      setAnswers(decodeAnswers(h));
      const s = Number.parseInt(new URLSearchParams(h.slice(1)).get('step') ?? '', 10);
      if (Number.isFinite(s)) setStep(Math.min(STEPS.length - 1, Math.max(0, s)));
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    const url = `${window.location.pathname}${window.location.search}#${encodeAnswers(answers)}&step=${step}`;
    window.history.replaceState(null, '', url);
  }, [answers, step, ready]);

  const set = <K extends keyof Answers>(k: K, v: Answers[K]) =>
    setAnswers((a) => {
      const next = { ...a, [k]: v };
      // Tailscale isn't offered on Railway; move to the recommended method there.
      if (next.hosting === 'railway' && next.access === 'tailscale') next.access = 'cloudflare';
      return next;
    });
  const toggle = (f: Feature) =>
    set('features', answers.features.includes(f) ? answers.features.filter((x) => x !== f) : [...answers.features, f]);

  const last = step === STEPS.length - 1;

  return (
    <section
      aria-label="Setup helper"
      className="not-prose my-6 overflow-hidden rounded-2xl border border-fd-border bg-fd-background"
    >
      <Progress step={step} onJump={setStep} />
      <div className="p-4 sm:p-6">
        <h2 className="text-xl font-semibold tracking-tight text-fd-foreground">{title(step)}</h2>
        <p className="mt-1 text-sm text-fd-muted-foreground">{subtitle(step)}</p>
        <div className="mt-5 min-w-0">
          {step === 0 && (
            <>
              <Choices choices={vehicleChoices} value={answers.vehicles} onChange={(v) => set('vehicles', v)} />
              <p className="mt-3 text-xs text-fd-muted-foreground">
                Rivian support through RivianMate is being built in{' '}
                <a className="underline" href={mainRepoUrl('issues/56')}>
                  issue #56
                </a>
                .
              </p>
              <Counter value={answers.teslaCount} onChange={(n) => set('teslaCount', n)} />
            </>
          )}
          {step === 1 && (
            <Choices choices={teslamateChoices} value={answers.teslamate} onChange={(v) => set('teslamate', v)} />
          )}
          {step === 2 && (
            <Choices
              choices={hostingChoices}
              value={answers.hosting}
              onChange={(v) => set('hosting', v)}
              icons={{ docker: <Server className="size-5" />, railway: <Cloud className="size-5" />, unraid: <Server className="size-5" /> }}
            />
          )}
          {step === 3 && (
            <Choices
              choices={accessChoices(answers.hosting)}
              value={answers.access}
              onChange={(v) => set('access', v)}
              icons={{ tailscale: <Lock className="size-5" />, pangolin: <Lock className="size-5" />, cloudflare: <Cloud className="size-5" /> }}
            />
          )}
          {step === 4 && <Features answers={answers} toggle={toggle} setIon={(v) => set('ion', v)} />}
          {step === 5 && <Result answers={answers} />}
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-fd-border px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => (step === 0 ? undefined : setStep(step - 1))}
          disabled={step === 0}
          className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-medium text-fd-foreground transition-colors hover:bg-fd-accent disabled:invisible"
        >
          <NavArrowLeft className="size-4" aria-hidden /> Back
        </button>
        <span className="text-xs tabular-nums text-fd-muted-foreground">
          Step {step + 1} of {STEPS.length}
        </span>
        {last ? (
          <button
            type="button"
            onClick={() => {
              setAnswers(defaultAnswers);
              setStep(0);
            }}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-fd-foreground transition-colors hover:bg-fd-accent"
          >
            <Refresh className="size-4" aria-hidden /> Start over
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setStep(step + 1)}
            className="inline-flex items-center gap-1 rounded-full bg-fd-primary px-4 py-2 text-sm font-medium text-fd-primary-foreground transition-opacity hover:opacity-90"
          >
            {step === STEPS.length - 2 ? 'Show my setup' : 'Next'} <NavArrowRight className="size-4" aria-hidden />
          </button>
        )}
      </div>
    </section>
  );
}

function title(step: number) {
  return [
    'Which vehicles?',
    'Do you run TeslaMate?',
    'Where will Aperture run?',
    'How will you reach it?',
    'Which optional features?',
    'Your setup',
  ][step];
}

function subtitle(step: number) {
  return [
    'Aperture reads the data your vehicle logger already collects.',
    'Aperture reads TeslaMate\u2019s database and MQTT, or keeps its own copy of your data from MyTeslaMate.',
    'The canonical Docker Compose files work on any host with Docker.',
    'Aperture publishes no ports. One access method signs you in.',
    'All optional, all bring-your-own. Each one shows where to get the key.',
    'Everything below was generated in your browser. Nothing was sent anywhere.',
  ][step];
}

function Progress({ step, onJump }: { step: number; onJump: (s: number) => void }) {
  return (
    <ol className="flex gap-1 px-4 pt-4 sm:px-6" aria-label="Steps">
      {STEPS.map((s, i) => (
        <li key={s} className="flex-1">
          <button
            type="button"
            onClick={() => onJump(i)}
            aria-current={i === step ? 'step' : undefined}
            aria-label={`Step ${i + 1}: ${s}`}
            className="group block w-full text-left"
          >
            <span
              className={cn(
                'block h-1 rounded-full transition-colors',
                i <= step ? 'bg-fd-primary' : 'bg-fd-muted group-hover:bg-fd-accent',
              )}
            />
            <span
              className={cn(
                'mt-1.5 hidden text-xs sm:block',
                i === step ? 'font-medium text-fd-foreground' : 'text-fd-muted-foreground',
              )}
            >
              {s}
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
}

function Choices<T extends string>({
  choices,
  value,
  onChange,
  icons,
}: {
  choices: Choice<T>[];
  value: T;
  onChange: (v: T) => void;
  icons?: Partial<Record<T, ReactNode>>;
}) {
  return (
    <div role="radiogroup" className="grid grid-cols-1 gap-2">
      {choices.map((c) => {
        const on = c.id === value && !c.soon;
        return (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={on}
            aria-disabled={!!c.soon}
            disabled={!!c.soon}
            onClick={() => onChange(c.id)}
            className={cn(
              'flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-colors sm:p-4',
              on ? 'border-fd-primary bg-fd-primary/5' : 'border-fd-border hover:bg-fd-accent',
              c.soon && 'cursor-not-allowed opacity-55 hover:bg-transparent',
            )}
          >
            {icons?.[c.id] && <span className="mt-0.5 text-fd-muted-foreground">{icons[c.id]}</span>}
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2">
                <span className="font-medium text-fd-foreground">{c.title}</span>
                {c.badge && <Badge tone="primary">{c.badge}</Badge>}
                {c.soon && <Badge>{c.soon.split(':')[0]}</Badge>}
              </span>
              <span className="mt-0.5 block text-sm text-fd-muted-foreground">
                {c.soon?.includes(':') ? c.soon.split(':').slice(1).join(':').trim() : c.text}
              </span>
            </span>
            <Radio on={on} />
          </button>
        );
      })}
    </div>
  );
}

function Radio({ on, square }: { on: boolean; square?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        'mt-0.5 flex size-5 shrink-0 items-center justify-center border transition-colors',
        square ? 'rounded-md' : 'rounded-full',
        on ? 'border-fd-primary bg-fd-primary text-fd-primary-foreground' : 'border-fd-border',
      )}
    >
      {on && <Check className="size-3.5" strokeWidth={2.5} />}
    </span>
  );
}

function Badge({ children, tone }: { children: ReactNode; tone?: 'primary' }) {
  return (
    <span
      className={cn(
        'rounded-full px-2 py-0.5 text-[11px] font-medium',
        tone === 'primary' ? 'bg-fd-primary/10 text-fd-primary' : 'bg-fd-muted text-fd-muted-foreground',
      )}
    >
      {children}
    </span>
  );
}

function Counter({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const btn =
    'flex size-9 items-center justify-center rounded-full border border-fd-border text-fd-foreground transition-colors hover:bg-fd-accent disabled:opacity-40';
  return (
    <div className="mt-5 flex items-center justify-between gap-4 rounded-xl bg-fd-card p-3 sm:p-4">
      <div>
        <div className="font-medium text-fd-foreground">How many Teslas?</div>
        <div className="text-sm text-fd-muted-foreground">One TeslaMate logs every car on a Tesla account.</div>
      </div>
      <div className="flex items-center gap-3">
        <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Fewer">
          <Minus className="size-4" />
        </button>
        <output className="w-6 text-center text-lg font-semibold tabular-nums text-fd-foreground" aria-live="polite">
          {value}
        </output>
        <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= 10} aria-label="More">
          <Plus className="size-4" />
        </button>
      </div>
    </div>
  );
}

function Features({
  answers,
  toggle,
  setIon,
}: {
  answers: Answers;
  toggle: (f: Feature) => void;
  setIon: (v: Answers['ion']) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-2">
      {featureInfo.map((f) => {
        const on = answers.features.includes(f.id);
        return (
          <div
            key={f.id}
            className={cn(
              'rounded-xl border transition-colors',
              on ? 'border-fd-primary bg-fd-primary/5' : 'border-fd-border',
            )}
          >
            <button
              type="button"
              role="checkbox"
              aria-checked={on}
              onClick={() => toggle(f.id)}
              className="flex w-full items-start gap-3 rounded-xl p-3 text-left hover:bg-fd-accent/60 sm:p-4"
            >
              <span className="mt-0.5 text-fd-muted-foreground">{featureIcon[f.id]}</span>
              <span className="min-w-0 flex-1">
                <span className="font-medium text-fd-foreground">{f.title}</span>
                <span className="mt-0.5 block text-sm text-fd-muted-foreground">{f.text}</span>
              </span>
              <Radio on={on} square />
            </button>
            {on && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-3 pb-3 text-sm sm:px-4 sm:pl-12">
                {f.id === 'ion' && (
                  <div role="radiogroup" aria-label="AI provider" className="flex flex-wrap gap-1.5">
                    {ionProviders.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        role="radio"
                        aria-checked={answers.ion === p.id}
                        onClick={() => setIon(p.id)}
                        className={cn(
                          'rounded-full border px-3 py-1 text-sm transition-colors',
                          answers.ion === p.id
                            ? 'border-fd-primary bg-fd-primary text-fd-primary-foreground'
                            : 'border-fd-border text-fd-foreground hover:bg-fd-accent',
                        )}
                      >
                        {p.title}
                      </button>
                    ))}
                  </div>
                )}
                {f.create && (
                  <a className="text-fd-primary hover:underline" href={f.create.href} target="_blank" rel="noreferrer">
                    Get it: {f.create.label} ↗
                  </a>
                )}
                <Link className="text-fd-primary hover:underline" href={f.doc}>
                  Docs
                </Link>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function Result({ answers }: { answers: Answers }) {
  const plan = useMemo(() => buildPlan(answers), [answers]);
  const railway = answers.hosting === 'railway';
  return (
    <div className="grid grid-cols-1 gap-6">
      <div className="flex flex-wrap gap-1.5">
        {plan.summary.map((s) => (
          <Badge key={s}>{s}</Badge>
        ))}
      </div>
      <ol className="grid grid-cols-1 gap-5">
        {plan.steps.map((s, i) => (
          <li key={s.title} className="flex gap-3">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-fd-muted text-xs font-semibold tabular-nums text-fd-foreground">
              {i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="font-medium text-fd-foreground">{s.title}</h3>
              <div className="mt-1 grid grid-cols-1 gap-1.5 text-sm leading-relaxed text-fd-muted-foreground">
                {s.text.map((t) => (
                  <p key={t}>
                    <Rich text={t} />
                  </p>
                ))}
              </div>
              {s.code && <CodeBlock value={s.code.value} />}
            </div>
          </li>
        ))}
      </ol>
      <div>
        <h3 className="font-medium text-fd-foreground">Generated config</h3>
        <p className="mt-1 text-sm text-fd-muted-foreground">
          {railway
            ? 'Service variables for the Railway project. Placeholders only: replace each <...> in Railway, then seal it.'
            : 'The lines to set in your .env, a copy of the main repo’s deploy/compose/.env.example. Placeholders only: replace each <...> on your server.'}
        </p>
        <CodeBlock value={plan.env} download={railway ? 'aperture-railway.env' : 'aperture.env'} />
      </div>
      {railway && railwayTemplateUrl() && (
        <a href={railwayTemplateUrl()} className="w-fit">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="https://railway.com/button.svg" alt="Deploy on Railway" height={40} />
        </a>
      )}
      <ShareLink />
    </div>
  );
}

function CodeBlock({ value, download }: { value: string; download?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked: the text is still selectable */
    }
  };
  const save = () => {
    const url = URL.createObjectURL(new Blob([value], { type: 'text/plain' }));
    const a = Object.assign(document.createElement('a'), { href: url, download });
    a.click();
    URL.revokeObjectURL(url);
  };
  const btn =
    'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-foreground';
  return (
    <div className="mt-2 overflow-hidden rounded-xl border border-fd-border bg-fd-card">
      <div className="flex justify-end gap-1 border-b border-fd-border px-2 py-1">
        <button type="button" onClick={copy} className={btn}>
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} {copied ? 'Copied' : 'Copy'}
        </button>
        {download && (
          <button type="button" onClick={save} className={btn}>
            <Download className="size-3.5" /> Download
          </button>
        )}
      </div>
      <pre className="overflow-x-auto p-3 font-mono text-[12.5px] leading-relaxed text-fd-card-foreground">
        <code>{value}</code>
      </pre>
    </div>
  );
}

function ShareLink() {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1500);
        } catch {
          /* ignore */
        }
      }}
      className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-fd-primary hover:underline"
    >
      {copied ? <Check className="size-4" /> : <LinkIcon className="size-4" />}
      {copied ? 'Link copied' : 'Copy a link to these answers'}
    </button>
  );
}

/** `code`, **bold** and [label](href). Site links go through next/link (basePath). */
function Rich({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith('`') && p.endsWith('`'))
          return (
            <code key={i} className="rounded bg-fd-muted px-1 py-0.5 font-mono text-[0.85em] text-fd-foreground">
              {p.slice(1, -1)}
            </code>
          );
        if (p.startsWith('**')) return <strong key={i} className="font-medium text-fd-foreground">{p.slice(2, -2)}</strong>;
        const m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(p);
        if (m)
          return m[2].startsWith('/') ? (
            <Link key={i} href={m[2]} className="text-fd-primary hover:underline">
              {m[1]}
            </Link>
          ) : (
            <a key={i} href={m[2]} target="_blank" rel="noreferrer" className="text-fd-primary hover:underline">
              {m[1]}
            </a>
          );
        return <Fragment key={i}>{p}</Fragment>;
      })}
    </>
  );
}
