// 仕様: SCR-legal
import { LegalPage } from "../LegalPage";
import { fileMetadata } from "../page-metadata";

const FILE = "PRIVACY.md";

export const metadata = fileMetadata(
  FILE,
  "silmo.jpでお預かりする情報と、その使いみちです。",
);

export default function PrivacyPage() {
  return <LegalPage file={FILE} />;
}
