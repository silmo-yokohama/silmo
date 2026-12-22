// 仕様: SCR-learning
import { getProfile } from '@/data/profile';
import { learningSource, sortLearning } from '@/domain/documents';
import { FileView } from '@/features/layout/FileView';
import { LearningList } from '@/features/profile/LearningList';

import { pageMetadata } from '../page-metadata';

export const metadata = pageMetadata('学習の記録', '/learning', '学んだことの記録。');

export default async function LearningPage() {
  const { learning, learningOrigin } = await getProfile();
  return (
    <FileView source={learningSource(learning)} language="markdown" origin={learningOrigin}>
      <LearningList items={sortLearning(learning)} />
    </FileView>
  );
}
