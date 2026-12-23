// 仕様: SCR-legal
import { fileMetadata } from "../page-metadata";
import { PlaceholderPage } from "../placeholder/PlaceholderPage";

export const metadata = fileMetadata(
  "PRIVACY.md",
  "silmo.jpでお預かりする情報と、その使いみちです。",
);

export default function PrivacyPage() {
  return <PlaceholderPage title="プライバシーポリシー" />;
}
