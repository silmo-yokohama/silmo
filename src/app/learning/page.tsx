// 仕様: SCR-learning
import { getProfile } from "@/data/profile";
import { sortLearning } from "@/domain/profile";
import { LearningList } from "@/features/profile/LearningList";

import { FilePage } from "../FilePage";
import { fileMetadata } from "../page-metadata";

const FILE = "learning.md";

export const metadata = fileMetadata(
  FILE,
  "本や勉強会で学んだことの記録です。",
);

export default async function LearningPage() {
  const { learning } = await getProfile();
  return (
    <FilePage file={FILE}>
      <LearningList items={sortLearning(learning)} />
    </FilePage>
  );
}
