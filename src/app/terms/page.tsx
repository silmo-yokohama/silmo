// 仕様: SCR-legal
import { fileMetadata } from "../page-metadata";
import { PlaceholderPage } from "../placeholder/PlaceholderPage";

export const metadata = fileMetadata(
  "TERMS.md",
  "silmo.jpをお使いいただくときの決まりです。",
);

export default function TermsPage() {
  return <PlaceholderPage title="利用規約" />;
}
