// 仕様: SCR-legal
import { Markdown } from '@/components/ui/markdown/Markdown';
import { FileView } from '@/features/layout/FileView';

import { pageMetadata } from '../page-metadata';
import { fileLink } from '../ReadmePage';
import { PLACEHOLDER_SOURCES } from '../sources';

export const metadata = pageMetadata('プライバシーポリシー', '/privacy');

const SOURCE = PLACEHOLDER_SOURCES['PRIVACY.md'];

export default function Page() {
  return (
    <FileView source={SOURCE} language="markdown">
      <Markdown source={SOURCE} toHref={fileLink} />
    </FileView>
  );
}
