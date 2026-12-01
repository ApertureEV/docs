import defaultMdxComponents from 'fumadocs-ui/mdx';
import { Step, Steps } from 'fumadocs-ui/components/steps';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import { CodeBlock, Pre } from 'fumadocs-ui/components/codeblock';
import type { MDXComponents } from 'mdx/types';
import type { ReactNode } from 'react';
import { mainRepoUrl, site } from '@/lib/shared';

/** A link into the main Aperture repository; the owner and repo come from site.config.mjs. */
function RepoLink({ path = '', children }: { path?: string; children: ReactNode }) {
  return <a href={mainRepoUrl(path)}>{children}</a>;
}

/** A shell block whose text needs the repo location. `{owner}`, `{repo}`, `{image}` and `{url}` are replaced. */
function RepoCode({ code }: { code: string }) {
  const text = code
    .replaceAll('{url}', mainRepoUrl())
    .replaceAll('{owner}', site.owner)
    .replaceAll('{repo}', site.mainRepo)
    .replaceAll('{image}', `ghcr.io/${site.owner.toLowerCase()}/aperture`);
  return (
    <CodeBlock>
      <Pre>
        <code>{text.trim()}</code>
      </Pre>
    </CodeBlock>
  );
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
    RepoCode,
    ComingSoon,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}

