// 仕様: SCR-contact
import { Markdown } from '@/components/ui/markdown/Markdown';
import { FileView } from '@/features/layout/FileView';

import { pageMetadata } from '../page-metadata';
import { fileLink } from '../ReadmePage';

export const metadata = pageMetadata('お問い合わせ', '/contact');

const SOURCE = '# CONTACT\n\nお問い合わせ。\n\nフォームは、このあと作ります。\n';

export default function Page() {
  return (
    <FileView source={SOURCE} language="markdown">
      <Markdown source={SOURCE} toHref={fileLink} />
    </FileView>
  );
}
