// 仕様: SCR-works
import { getWorks } from '@/data/works';
import { worksSource } from '@/domain/documents';
import { FileView } from '@/features/layout/FileView';
import { WorkList } from '@/features/works/WorkList';
import { pageMetadata } from '@/features/share/page-metadata';


export const metadata = pageMetadata({
  title: '業務経歴',
  path: '/works',
  description: 'これまでの業務経歴を、新しい順に並べています。',
});

export default async function WorksPage() {
  const works = await getWorks();
  return (
    <FileView source={worksSource(works)} language="markdown">
      <WorkList works={works} />
    </FileView>
  );
}
