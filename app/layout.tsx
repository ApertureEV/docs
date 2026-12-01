import type { Metadata } from 'next';
import { Provider } from '@/components/provider';
import { site } from '@/lib/shared';
import './global.css';

export const metadata: Metadata = {
  title: { default: `${site.name} docs`, template: `%s · ${site.name}` },
  description: site.description,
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
