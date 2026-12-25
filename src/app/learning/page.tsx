// 仕様: SCR-learning
// 設計: ARC-pages
import type { Metadata } from "next";

import { getProfile } from "@/data/profile";
import { FILES } from "@/domain/files";
import { hasLearning, sortLearning } from "@/domain/profile";
import { LearningList } from "@/features/profile/LearningList";

import { FilePage } from "../FilePage";
import { MissingFile } from "../MissingFile";
import { fileMetadata, MISSING_METADATA } from "../page-metadata";

export async function generateMetadata(): Promise<Metadata> {
  if (!hasLearning(await getProfile())) return MISSING_METADATA;
  return fileMetadata(FILES.learning, "本や勉強会で学んだことの記録です。");
}

/** 1件もないあいだは、ない住所と同じに返す */
export default async function LearningPage() {
  const profile = await getProfile();
  if (!hasLearning(profile)) return <MissingFile />;
  return (
    <FilePage file={FILES.learning}>
      <LearningList items={sortLearning(profile.learning)} />
    </FilePage>
  );
}
