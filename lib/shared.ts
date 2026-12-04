import { site } from '@/site.config.mjs';

export { site, githubUrl, mainRepoUrl, docsRepoUrl, pagesUrl, demoUrl, withBase, railwayTemplateUrl } from '@/site.config.mjs';

export const appName = site.name;
export const docsRoute = '/';

export const gitConfig = {
  user: site.owner,
  repo: site.docsRepo,
  branch: site.branch,
};
