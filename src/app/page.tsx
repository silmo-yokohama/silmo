// 仕様: SCR-readme, SCR-common
// 設計: ARC-guards
import { CHANGELOG } from "@/data/changelog";
import { getProfile } from "@/data/profile";
import { getWorks } from "@/data/works";
import { readmeContent } from "@/domain/documents";
import { FILES } from "@/domain/files";
import { personJsonLd } from "@/domain/json-ld";
import { toYearMonth } from "@/domain/year-month";
import { ReadmePreview } from "@/features/profile/ReadmePreview";
import { RecentWorks } from "@/features/works/RecentWorks";

import { FilePage } from "./FilePage";
import { readmeMetadata } from "./page-metadata";

export const generateMetadata = async () => readmeMetadata(await getProfile());

export default async function ReadmePage() {
  const [profile, works] = await Promise.all([getProfile(), getWorks()]);
  const content = readmeContent(profile, works, toYearMonth(new Date()));
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: personJsonLd(profile) }}
      />
      <FilePage file={FILES.readme}>
        <ReadmePreview
          profile={profile}
          content={content}
          releases={CHANGELOG}
          recentWorks={
            content.recentWorks.length > 0 && (
              <RecentWorks works={content.recentWorks} />
            )
          }
        />
      </FilePage>
    </>
  );
}
