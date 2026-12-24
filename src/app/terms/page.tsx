// 仕様: SCR-legal
import { FILES } from "@/domain/files";
import { MarkdownPage } from "../MarkdownPage";
import { fileMetadata } from "../page-metadata";

export const metadata = fileMetadata(
  FILES.terms,
  "silmo.jpを閲覧する際の決まりです。",
);

export default function TermsPage() {
  return <MarkdownPage file={FILES.terms} />;
}
