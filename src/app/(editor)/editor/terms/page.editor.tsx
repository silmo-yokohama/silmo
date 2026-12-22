// 仕様: SCR-legal
import { Markdown } from '@/components/ui/markdown/Markdown';
import { TERMS_SOURCE } from '@/domain/legal';
import { FileView } from '@/features/layout/FileView';

import { pageMetadata } from '../page-metadata';
import { fileLink } from '../ReadmePage';

export const metadata = pageMetadata({
  title: '利用規約',
  path: '/terms',
  description: 'silmo.jpをお使いいただくときの決まりです。',
});

export default function Page() {
  return (
    <FileView source={TERMS_SOURCE} language="markdown">
      <Markdown source={TERMS_SOURCE} toHref={fileLink} />
    </FileView>
  );
}
