import defaultMdxComponents from 'fumadocs-ui/mdx';
import { Step, Steps } from 'fumadocs-ui/components/steps';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import { Callout as FdCallout, type CalloutType } from 'fumadocs-ui/components/callout';
import { LightBulbOn } from 'iconoir-react';
import { CheckCircle, InfoCircle, WarningTriangle, XmarkCircle } from 'iconoir-react/solid';
import type { ComponentProps } from 'react';
import type { MDXComponents } from 'mdx/types';
import type { ReactNode } from 'react';
import { demoUrl, mainRepoUrl, railwayTemplateUrl } from '@/lib/shared';
import { SetupWizard } from '@/components/setup-wizard';

/** A link into the main Aperture repository; the owner and repo come from site.config.mjs. */
function RepoLink({ path = '', children }: { path?: string; children: ReactNode }) {
  return <a href={mainRepoUrl(path)}>{children}</a>;
}

/** A link to the live demo; the URL comes from site.config.mjs. */
function DemoLink({ children }: { children?: ReactNode }) {
  return <a href={demoUrl()}>{children ?? 'Live demo'}</a>;
}

// Callout icons drawn with Iconoir instead of Fumadocs' built-in set (same size and colour).
const calloutIcon = 'size-5 -me-0.5 shrink-0 text-(--callout-color)';
const CALLOUT_ICONS: Record<string, ReactNode> = {
  info: <InfoCircle className={calloutIcon} aria-hidden />,
  tip: <InfoCircle className={calloutIcon} aria-hidden />,
  warn: <WarningTriangle className={calloutIcon} aria-hidden />,
  warning: <WarningTriangle className={calloutIcon} aria-hidden />,
  error: <XmarkCircle className={calloutIcon} aria-hidden />,
  success: <CheckCircle className={calloutIcon} aria-hidden />,
  idea: <LightBulbOn className={calloutIcon} strokeWidth={1.75} aria-hidden />,
};

function Callout({ type = 'info', icon, ...props }: ComponentProps<typeof FdCallout>) {
  return <FdCallout type={type} icon={icon ?? CALLOUT_ICONS[type as CalloutType]} {...props} />;
}

/** The standard banner for features that are merged in review but not released yet. */
function ComingSoon({ children }: { children?: ReactNode }) {
  return (
    <Callout type="info" title="Coming in the next release">
      {children ?? 'This feature is finished and in review in the main repository. Names and defaults may still change before release.'}
    </Callout>
  );
}

/**
 * The Deploy on Railway button. It renders only once the owner has published the template in Railway's
 * dashboard and set `railwayTemplateCode` in site.config.mjs; until then it says so instead of faking a link.
 */
function RailwayButton() {
  const href = railwayTemplateUrl();
  if (!href)
    return (
      <Callout type="info" title="Template not published yet">
        The one-click Railway template is being set up. Until it is live, create the services by hand as described
        below.
      </Callout>
    );
  return (
    <a href={href} className="not-prose inline-block">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="https://railway.com/button.svg" alt="Deploy on Railway" height={40} />
    </a>
  );
}

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    Callout,
    Step,
    Steps,
    Tab,
    Tabs,
    RepoLink,
    DemoLink,
    ComingSoon,
    SetupWizard,
    RailwayButton,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}

