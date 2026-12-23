// 仕様: SCR-skills
import { getProfile } from '@/data/profile';
import { getWorks } from '@/data/works';
import { skillsSource, toSkillRows } from '@/domain/documents';
import { toYearMonth } from '@/domain/year-month';
import { FileView } from '@/features/layout/FileView';
import { SkillTable } from '@/features/profile/SkillTable';
import { pageMetadata } from '@/features/share/page-metadata';


export const metadata = pageMetadata({
  title: 'スキル',
  path: '/skills.yml',
  description: '使える技術と、業務経歴の期間から数えた経験年数の一覧です。',
});

export default async function SkillsPage() {
  const [profile, works] = await Promise.all([getProfile(), getWorks()]);
  const rows = toSkillRows(profile.skills, works, toYearMonth(new Date()));
  return (
    <FileView
      source={skillsSource(rows)}
      language="yaml"
      // 今の業務経歴には技術名が一部しかない。その間は、数えた年数が全部ではないと分かるようにする
      origin={works.some((work) => work.origin === 'partial') ? 'partial' : 'full'}
    >
      <SkillTable rows={rows} />
    </FileView>
  );
}
