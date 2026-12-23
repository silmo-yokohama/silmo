// 仕様: SCR-learning
import type { Metadata } from 'next';

import { getProfile } from '@/data/profile';
import { learningSource, sortLearning } from '@/domain/documents';
import { FileView } from '@/features/layout/FileView';
import { LearningList } from '@/features/profile/LearningList';
import { pageMetadata } from '@/features/share/page-metadata';


export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata({
    title: '学習の記録',
    path: '/learning',
    description: '本や勉強会で学んだことの記録です。',
    hidden: (await getProfile()).learningOrigin === 'sample',
  });
}

export default async function LearningPage() {
  const { learning, learningOrigin } = await getProfile();
  return (
    <FileView source={learningSource(learning)} language="markdown" origin={learningOrigin}>
      <LearningList items={sortLearning(learning)} />
    </FileView>
  );
}
