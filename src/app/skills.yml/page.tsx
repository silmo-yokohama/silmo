// 仕様: SCR-skills
import { getProfile } from "@/data/profile";
import { getWorks } from "@/data/works";
import { groupSkillsWithUsage } from "@/domain/experience";
import { FILES } from "@/domain/files";
import { toYearMonth } from "@/domain/year-month";
import { SkillTables } from "@/features/profile/SkillTables";

import { FilePage } from "../FilePage";
import { fileMetadata } from "../page-metadata";

export const metadata = fileMetadata(
  FILES.skills,
  "使える技術と、業務経歴の期間から数えた経験年数の一覧です。",
);

export default async function SkillsPage() {
  const [{ skills }, works] = await Promise.all([getProfile(), getWorks()]);
  const now = toYearMonth(new Date());
  return (
    <FilePage file={FILES.skills}>
      <SkillTables groups={groupSkillsWithUsage(skills, works, now)} />
    </FilePage>
  );
}
