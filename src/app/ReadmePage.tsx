// 仕様: SCR-readme
import { CHANGELOG } from '@/data/changelog';
import { getProfile } from '@/data/profile';
import { getWorks } from '@/data/works';
import { readmeContent, readmeSource } from '@/domain/documents';
import { personJsonLd, toScriptJson } from '@/domain/person';
import { SITE } from '@/domain/site';
import { toYearMonth } from '@/domain/year-month';
import { FileView } from '@/features/layout/FileView';
import { ReadmePreview } from '@/features/profile/ReadmePreview';
import { WorkItems } from '@/features/works/WorkList';

/** `/` と `/readme` の両方で出す自己紹介 */
export async function ReadmePage() {
  const [profile, works] = await Promise.all([getProfile(), getWorks()]);
  const now = toYearMonth(new Date());
  const content = readmeContent(profile, works, CHANGELOG, now);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toScriptJson(personJsonLd(profile, SITE.url)) }}
      />
      <FileView source={readmeSource(profile, works, CHANGELOG, now)} language="markdown">
        <ReadmePreview
          profile={profile}
          content={content}
          recentWorks={content.works.length > 0 && <WorkItems works={content.works} />}
        />
      </FileView>
    </>
  );
}
