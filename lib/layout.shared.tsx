import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import Link from 'next/link';
import { Lockup } from '@/components/brand';
import { demoUrl, docsRepoUrl } from './shared';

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
          <a href={demoUrl()} className="ap-navdemo">
            Live demo
          </a>
        </nav>
      ),
    },
    // The desktop nav links above are hidden on phones; this puts the demo in the mobile menu too.
    links: [{ text: 'Live demo', url: demoUrl(), external: true, on: 'menu' }],
    githubUrl: docsRepoUrl(),
  };
}
