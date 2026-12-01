import type { Metadata } from 'next';
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/notebook/page';
import { getMDXComponents } from '@/components/mdx';
import { formatDate, releaseId, releases } from '@/lib/changelog';
import { docsRepoUrl, site } from '@/lib/shared';

export const metadata: Metadata = {
  title: 'Changelog',
  description: 'What changed in each Aperture release.',
};

/**
 * Timeline of releases. Add a release by adding content/changelog/<version>.mdx; nothing else needs editing.
 */
export default function ChangelogPage() {
  const toc = releases.map((r) => ({
    title: `v${r.version.replace(/^v/, '')} · ${r.title}`,
    url: `#${releaseId(r.version)}`,
    depth: 2,
  }));

  return (
    <DocsPage toc={toc} breadcrumb={{ enabled: false }}>
      <div className="ap-page-head">
        <DocsTitle>Changelog</DocsTitle>
      </div>
      <DocsDescription className="ap-lead">
        What changed in each Aperture release. Source:{' '}
        <a href={docsRepoUrl(`tree/${site.branch}/content/changelog`)}>content/changelog</a>.
      </DocsDescription>
      <DocsBody>
        <ol className="ap-timeline">
          {releases.map((r, i) => {
            const Body = r.body;
            const v = `v${r.version.replace(/^v/, '')}`;
            return (
              <li key={r.version} className="ap-release" data-latest={i === 0 || undefined}>
                <div className="ap-release-date">
                  <time dateTime={r.date}>{formatDate(r.date)}</time>
                </div>
                <div className="ap-release-rail" aria-hidden>
                  <span className="ap-release-dot" />
                </div>
                <div className="ap-release-body">
                  <h2 id={releaseId(r.version)} className="ap-release-title">
                    <span className="ap-version">{v}</span>
                    <span>{r.title}</span>
                  </h2>
                  <div className="ap-tags">
                    {r.unreleased && <span className="ap-tag ap-tag-accent">Unreleased</span>}
                    {r.tags?.map((t) => (
                      <span key={t} className="ap-tag">
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="ap-release-content">
                    <Body components={getMDXComponents()} />
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </DocsBody>
    </DocsPage>
  );
}
