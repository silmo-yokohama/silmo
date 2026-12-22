// 仕様: SCR-skills
import { getProfile } from '@/data/profile';
import { getWorks } from '@/data/works';
import { skillsSource, toSkillRows } from '@/domain/documents';
import { toYearMonth } from '@/domain/year-month';
import { FileView } from '@/features/layout/FileView';
import { SkillTable } from '@/features/profile/SkillTable';

import { pageMetadata } from '../page-metadata';

export const metadata = pageMetadata(
  'スキル',
  '/skills.yml',
  'スキルと、業務経歴の期間から数えた経験年数。',
);

export default async function SkillsPage() {
  const [profile, works] = await Promise.all([getProfile(), getWorks()]);
  const rows = toSkillRows(profile.skills, works, toYearMonth(new Date()));
  return (
    <FileView source={skillsSource(rows)} language="yaml">
      <SkillTable rows={rows} />
    </FileView>
  );
}
