import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import Link from 'next/link';
import { Lockup } from '@/components/brand';
import { docsRepoUrl } from './shared';

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      // Ion lockup; it animates in only on the home page (components/home-intro.tsx).
      title: (
        <span className="ap-navlogo">
          <Lockup className="h-6 w-auto" />
        </span>
      ),
      children: (
        <nav className="ap-navlinks">
          <Link href="/">Docs</Link>
          <Link href="/features/dashboard/">Features</Link>
          <Link href="/reference/api/">API</Link>
          <Link href="/changelog/">Changelog</Link>
        </nav>
      ),
    },
    githubUrl: docsRepoUrl(),
  };
}
