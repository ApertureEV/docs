import { defineCollections } from 'fumadocs-mdx/macro';

/**
 * Releases for the changelog page: one MDX file per release in content/changelog/.
 * Frontmatter: version, date (YYYY-MM-DD), title, optional tags and `unreleased: true`.
 * The newest version comes first; files are sorted by date, then version.
 */
export interface ReleaseFrontmatter {
  version: string;
  date: string;
  title: string;
  tags?: string[];
  unreleased?: boolean;
}

const collection = defineCollections({ type: 'doc', dir: 'content/changelog' });

type Entry = (typeof collection.entries)[number] & ReleaseFrontmatter;

const num = (v: string) => v.replace(/^v/, '').split('.').map((n) => parseInt(n, 10) || 0);
const cmpVersion = (a: string, b: string) => {
  const [x, y] = [num(a), num(b)];
  for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) - (y[i] ?? 0);
  return 0;
};

export const releases: Entry[] = (collection.entries as Entry[])
  .slice()
  .sort((a, b) => b.date.localeCompare(a.date) || cmpVersion(b.version, a.version));

export const releaseId = (version: string) => `v${version.replace(/^v/, '').replaceAll('.', '-')}`;

export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
