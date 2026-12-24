// 仕様: SCR-legal
import { FILES } from "@/domain/files";
import { MarkdownPage } from "../MarkdownPage";
import { fileMetadata } from "../page-metadata";

export const metadata = fileMetadata(
  FILES.privacy,
  "silmo.jpで取得する情報と、その利用方法です。",
);

export default function PrivacyPage() {
  return <MarkdownPage file={FILES.privacy} />;
}
