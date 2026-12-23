// 仕様: SCR-work
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getWorks } from '@/data/works';
import { workSource } from '@/domain/documents';
import { workDescription } from '@/domain/share';
import { FileView } from '@/features/layout/FileView';
import { WorkPreview } from '@/features/works/WorkPreview';
import { pageMetadata } from '@/features/share/page-metadata';


type Props = { params: Promise<{ id: string }> };

export async function generateStaticParams() {
  return (await getWorks()).map(({ id }) => ({ id }));
}

async function findWork({ params }: Props) {
  const { id } = await params;
  return (await getWorks()).find((work) => work.id === id) ?? notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const work = await findWork(props);
  return pageMetadata({
    title: work.title,
    path: `/works/${work.id}`,
    description: workDescription(work),
    hidden: work.origin === 'sample',
    image: {
      path: `/works/${work.id}/share.png`,
      alt: 'コードエディタ風の画面に、業務経歴の題、期間、役割、使った技術が出ている',
    },
  });
}

export default async function WorkPage(props: Props) {
  const work = await findWork(props);
  return (
    <FileView source={workSource(work)} language="markdown" origin={work.origin}>
      <WorkPreview work={work} />
    </FileView>
  );
}
