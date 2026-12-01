// The one place that knows where this site and the Aperture repos live.
// Moving to a GitHub organization or a custom domain is a one-line change here.

const owner = 'Anrew3';
const docsRepo = 'Aperture-Docs';

export const site = {
  name: 'Aperture',
  description: 'Documentation for Aperture, a modern self-hosted UI for TeslaMate.',
  owner,
  docsRepo,
  mainRepo: 'Aperture---SelfHosted-TeslaMate-Modern-UI',
  branch: 'main',
  // GitHub Pages project sites live under /<repo>. Set to '' when a custom domain is used.
  basePath: `/${docsRepo}`,
};

export const githubUrl = (repo, path = '') =>
  `https://github.com/${site.owner}/${repo}${path ? `/${path.replace(/^\//, '')}` : ''}`;
export const mainRepoUrl = (path = '') => githubUrl(site.mainRepo, path);
export const docsRepoUrl = (path = '') => githubUrl(site.docsRepo, path);
export const pagesUrl = () =>
  `https://${site.owner.toLowerCase()}.github.io${site.basePath ? site.basePath : ''}/`;
/** Prefix a site-absolute path with the basePath (for fetches that bypass next/link). */
export const withBase = (path) => `${site.basePath}${path}`;
