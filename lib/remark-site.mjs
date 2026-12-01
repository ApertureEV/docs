// Replaces repo placeholders in code blocks and inline code with values from site.config.mjs,
// so moving the repos is a one-place change even inside copy-paste commands:
//   __OWNER__      GitHub owner                 (e.g. ApertureEV)
//   __MAIN_REPO__  owner/repo of the main repo  (e.g. ApertureEV/aperture)
//   __GHCR__       GHCR namespace, lowercase    (e.g. ghcr.io/apertureev)
import { site } from '../site.config.mjs';

const values = {
  __MAIN_REPO__: `${site.owner}/${site.mainRepo}`,
  __OWNER__: site.owner,
  __GHCR__: `ghcr.io/${site.owner.toLowerCase()}`,
};

const fill = (s) => Object.entries(values).reduce((acc, [k, v]) => acc.replaceAll(k, v), s);

function walk(node) {
  if ((node.type === 'code' || node.type === 'inlineCode') && typeof node.value === 'string') node.value = fill(node.value);
  if (node.children) node.children.forEach(walk);
}

export default function remarkSite() {
  return (tree) => walk(tree);
}
