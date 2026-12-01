import type { Metadata } from 'next';
import { Provider } from '@/components/provider';
import { pagesUrl, site } from '@/lib/shared';
import './global.css';

export const metadata: Metadata = {
  title: { default: `${site.name} docs`, template: `%s · ${site.name}` },
  description: site.description,
  // Origin only: Next adds the basePath to file-based metadata (icon, opengraph-image) itself.
  metadataBase: new URL(new URL(pagesUrl()).origin),
  openGraph: { siteName: `${site.name} docs`, type: 'website' },
  twitter: { card: 'summary_large_image' },
};

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="flex flex-col min-h-screen">
        <Provider>{children}</Provider>
      </body>
    </html>
  );
}
