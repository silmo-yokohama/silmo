// 仕様: SCR-legal
import { FILES } from "@/domain/files";
import { LegalPage } from "../LegalPage";
import { fileMetadata } from "../page-metadata";

export const metadata = fileMetadata(
  FILES.terms,
  "silmo.jpを閲覧する際の決まりです。",
);

export default function TermsPage() {
  return <LegalPage file={FILES.terms} />;
}
