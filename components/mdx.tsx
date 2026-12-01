import defaultMdxComponents from 'fumadocs-ui/mdx';
import { Step, Steps } from 'fumadocs-ui/components/steps';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import type { MDXComponents } from 'mdx/types';
import type { ReactNode } from 'react';
import { demoUrl, mainRepoUrl } from '@/lib/shared';

/** A link into the main Aperture repository; the owner and repo come from site.config.mjs. */
function RepoLink({ path = '', children }: { path?: string; children: ReactNode }) {
  return <a href={mainRepoUrl(path)}>{children}</a>;
}

/** A link to the live demo; the URL comes from site.config.mjs. */
function DemoLink({ children }: { children?: ReactNode }) {
  return <a href={demoUrl()}>{children ?? 'Live demo'}</a>;
}

/** The standard banner for features that are merged in review but not released yet. */
function ComingSoon({ children }: { children?: ReactNode }) {
  const { Callout } = defaultMdxComponents;
  return (
    <Callout type="info" title="Coming in the next release">
      {children ?? 'This feature is finished and in review in the main repository. Names and defaults may still change before release.'}
    </Callout>
  );
}

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    Step,
    Steps,
    Tab,
    Tabs,
    RepoLink,
    DemoLink,
    ComingSoon,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}

