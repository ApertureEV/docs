import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { appName, docsRepoUrl } from './shared';

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      // Text title only: no logo.
      title: <span className="font-semibold tracking-tight">{appName}</span>,
    },
    githubUrl: docsRepoUrl(),
  };
}
