// 仕様: SCR-legal
import { Markdown } from '@/components/ui/markdown/Markdown';
import { PRIVACY_SOURCE } from '@/domain/legal';
import { FileView } from '@/features/layout/FileView';

import { pageMetadata } from '../page-metadata';
import { fileLink } from '../ReadmePage';

export const metadata = pageMetadata({
  title: 'プライバシーポリシー',
  path: '/privacy',
  description: 'silmo.jpでお預かりする情報と、その使いみちです。',
});

export default function Page() {
  return (
    <FileView source={PRIVACY_SOURCE} language="markdown">
      <Markdown source={PRIVACY_SOURCE} toHref={fileLink} />
    </FileView>
  );
}
