// 仕様: SCR-readme
import { CHANGELOG } from "@/data/changelog";
import { getProfile } from "@/data/profile";
import { getWorks } from "@/data/works";
import { readmeContent } from "@/domain/documents";
import { toYearMonth } from "@/domain/year-month";
import { ReadmePreview } from "@/features/profile/ReadmePreview";
import { WorkEntries } from "@/features/works/WorkEntries";

import { FilePage } from "./FilePage";
import { readmeMetadata } from "./page-metadata";

export const generateMetadata = async () => readmeMetadata(await getProfile());

export default async function ReadmePage() {
  const [profile, works] = await Promise.all([getProfile(), getWorks()]);
  const content = readmeContent(profile, works, toYearMonth(new Date()));
  return (
    <FilePage file="README.md">
      <ReadmePreview
        profile={profile}
        content={content}
        releases={CHANGELOG}
        recentWorks={
          content.recentWorks.length > 0 && (
            <WorkEntries works={content.recentWorks} />
          )
        }
      />
    </FilePage>
  );
}
