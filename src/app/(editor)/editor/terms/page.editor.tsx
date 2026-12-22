// 仕様: SCR-legal
import { Markdown } from '@/components/ui/markdown/Markdown';
import { FileView } from '@/features/layout/FileView';

import { pageMetadata } from '../page-metadata';
import { fileLink } from '../ReadmePage';

export const metadata = pageMetadata('利用規約', '/terms');

const SOURCE = '# TERMS\n\n利用規約。\n\n本文は、お問い合わせのフォームと一緒に入れます。\n';

export default function Page() {
  return (
    <FileView source={SOURCE} language="markdown">
      <Markdown source={SOURCE} toHref={fileLink} />
    </FileView>
  );
}
