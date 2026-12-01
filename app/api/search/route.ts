import { source } from '@/lib/source';
import { createFromSource } from 'fumadocs-core/search/server';

// Exported at build time as a static index; the browser searches it locally (Orama).
export const revalidate = false;

export const { staticGET: GET } = createFromSource(source, {
  language: 'english',
});
