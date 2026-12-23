// 仕様: SCR-learning
import { getProfile } from "@/data/profile";
import { FILES } from "@/domain/files";
import { sortLearning } from "@/domain/profile";
import { LearningList } from "@/features/profile/LearningList";

import { FilePage } from "../FilePage";
import { fileMetadata } from "../page-metadata";

export const metadata = fileMetadata(
  FILES.learning,
  "本や勉強会で学んだことの記録です。",
);

export default async function LearningPage() {
  const { learning } = await getProfile();
  return (
    <FilePage file={FILES.learning}>
      <LearningList items={sortLearning(learning)} />
    </FilePage>
  );
}
