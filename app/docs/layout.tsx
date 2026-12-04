import type { ReactNode } from 'react';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { source } from '../../lib/docs-source';

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <DocsLayout
      tree={source.getPageTree()}
      nav={{ title: 'Unipedia Docs', url: '/docs' }}
      links={[
        { text: 'دانشنامه', url: '/fa' },
        { text: 'GitHub', url: 'https://github.com/ArminNeyrizi/unipedia' },
      ]}
    >
      {children}
    </DocsLayout>
  );
}
