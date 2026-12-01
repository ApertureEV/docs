import { source } from '@/lib/source';
import { notFound } from 'next/navigation';

// Raw MDX of every page, exported as static .md files for the "Copy page" button and AI tools.
export const revalidate = false;

export async function GET(_req: Request, { params }: RouteContext<'/md/[...slug]'>) {
  const { slug } = await params;
  const parts = [...slug];
  parts[parts.length - 1] = parts[parts.length - 1].replace(/\.md$/, '');
  const page = source.getPage(parts[0] === 'index' && parts.length === 1 ? [] : parts);
  if (!page) notFound();
  const body = await page.data.getText('raw');
  return new Response(body, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
}

export function generateStaticParams() {
  return source.getPages().map((page) => {
    const slug = page.slugs.length ? [...page.slugs] : ['index'];
    slug[slug.length - 1] += '.md';
    return { slug };
  });
}
