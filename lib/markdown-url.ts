/** Site-relative URL of a page's raw Markdown (see app/md/[...slug]/route.ts). basePath is added by the caller. */
export const markdownUrl = (slugs: string[]) => `/md/${slugs.length ? slugs.join('/') : 'index'}.md`;
