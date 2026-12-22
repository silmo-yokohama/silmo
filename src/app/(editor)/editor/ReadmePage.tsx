// 仕様: SCR-readme
import { Markdown } from '@/components/ui/markdown/Markdown';
import { getProfile } from '@/data/profile';
import { getWorks } from '@/data/works';
import { readmeSource } from '@/domain/documents';
import { toHref, toPath } from '@/domain/files';
import { toYearMonth } from '@/domain/year-month';
import { FileView } from '@/features/layout/FileView';

/** 文書の中のリンク。外のサイトのほかは、ファイルの道筋として住所に変える */
export const fileLink = (href: string) =>
  href.startsWith('https://') ? null : toHref(toPath(href));

/** `/` と `/readme` の両方で出す自己紹介 */
export async function ReadmePage() {
  const [profile, works] = await Promise.all([getProfile(), getWorks()]);
  const source = readmeSource(profile, works, toYearMonth(new Date()));
  return (
    <FileView source={source} language="markdown">
      <Markdown source={source} toHref={fileLink} />
    </FileView>
  );
}
