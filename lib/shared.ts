import { site } from '@/site.config.mjs';

export { site, githubUrl, mainRepoUrl, docsRepoUrl, pagesUrl, withBase } from '@/site.config.mjs';

export const appName = site.name;
export const docsRoute = '/docs';

export const gitConfig = {
  user: site.owner,
  repo: site.docsRepo,
  branch: site.branch,
};
