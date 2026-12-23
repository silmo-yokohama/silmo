// 仕様: SCR-legal
import { TERMS_SOURCE } from "@/domain/legal";

import { LegalPage } from "../LegalPage";
import { fileMetadata } from "../page-metadata";

const FILE = "TERMS.md";

export const metadata = fileMetadata(
  FILE,
  "silmo.jpをお使いいただくときの決まりです。",
);

export default function TermsPage() {
  return <LegalPage file={FILE} source={TERMS_SOURCE} />;
}
