// 仕様: SCR-legal
import { Markdown } from '@/components/ui/markdown/Markdown';
import { linkToPath } from '@/domain/files';
import { PRIVACY_SOURCE } from '@/domain/legal';
import { FileView } from '@/features/layout/FileView';
import { pageMetadata } from '@/features/share/page-metadata';


export const metadata = pageMetadata({
  title: 'プライバシーポリシー',
  path: '/privacy',
  description: 'silmo.jpでお預かりする情報と、その使いみちです。',
});

export default function Page() {
  return (
    <FileView source={PRIVACY_SOURCE} language="markdown">
      <Markdown source={PRIVACY_SOURCE} toHref={linkToPath} />
    </FileView>
  );
}
