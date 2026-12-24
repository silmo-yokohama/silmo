// 仕様: SCR-legal
import { FILES } from "@/domain/files";
import { MarkdownPage } from "../MarkdownPage";
import { fileMetadata } from "../page-metadata";

export const metadata = {
  ...fileMetadata(FILES.terms, "silmo.jpを閲覧する際の決まりです。"),
  // 試し: SEO の点をわざと下げる
  robots: { index: false },
};

export default function TermsPage() {
  return <MarkdownPage file={FILES.terms} />;
}
