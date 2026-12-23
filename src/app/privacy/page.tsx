// 仕様: SCR-legal
import { FILES } from "@/domain/files";
import { LegalPage } from "../LegalPage";
import { fileMetadata } from "../page-metadata";

export const metadata = fileMetadata(
  FILES.privacy,
  "silmo.jpでお預かりする情報と、その使いみちです。",
);

export default function PrivacyPage() {
  return <LegalPage file={FILES.privacy} />;
}
