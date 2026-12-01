import { source } from '@/lib/source';
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  MarkdownCopyButton,
  ViewOptionsPopover,
} from 'fumadocs-ui/layouts/notebook/page';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'iconoir-react';
import { findNeighbour } from 'fumadocs-core/page-tree';
import { getMDXComponents } from '@/components/mdx';
import { HomeIntro } from '@/components/home-intro';
import type { Metadata } from 'next';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import { docsRepoUrl, site } from '@/lib/shared';
import { markdownUrl } from '@/lib/markdown-url';

export default async function Page(props: PageProps<'/[[...slug]]'>) {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  const MDX = page.data.body;
  const editUrl = docsRepoUrl(`blob/${site.branch}/content/docs/${encodeURI(page.path)}`);
  const { previous, next } = findNeighbour(source.getPageTree(), page.url);
  const isHome = page.slugs.length === 0;

  return (
    <DocsPage toc={page.data.toc} full={page.data.full} breadcrumb={{ enabled: false }}>
      {isHome && <HomeIntro />}
      <div className="ap-page-head">
        <DocsTitle>{page.data.title}</DocsTitle>
        <div className="ap-page-actions">
          <div className="ap-split">
            <MarkdownCopyButton markdownUrl={markdownUrl(page.slugs)} />
            <ViewOptionsPopover markdownUrl={markdownUrl(page.slugs)} githubUrl={editUrl} />
          </div>
          {previous ? (
            <Link href={previous.url} className="ap-icon-btn" aria-label={`Previous: ${previous.name}`}>
              <ArrowLeft />
            </Link>
          ) : (
            <span className="ap-icon-btn" aria-disabled>
              <ArrowLeft />
            </span>
          )}
          {next ? (
            <Link href={next.url} className="ap-icon-btn" aria-label={`Next: ${next.name}`}>
              <ArrowRight />
            </Link>
          ) : (
            <span className="ap-icon-btn" aria-disabled>
              <ArrowRight />
            </span>
          )}
        </div>
      </div>
      <DocsDescription className="ap-lead">{page.data.description}</DocsDescription>
      <DocsBody>
        <MDX
          components={getMDXComponents({
            // link to other pages with relative file paths, e.g. ./setup.mdx#anchor
            a: createRelativeLink(source, page),
          })}
        />
      </DocsBody>
    </DocsPage>
  );
}

export async function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata(props: PageProps<'/[[...slug]]'>): Promise<Metadata> {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.description,
  };
}
