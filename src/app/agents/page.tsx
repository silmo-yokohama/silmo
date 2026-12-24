// 仕様: SCR-agents
import { FILES } from "@/domain/files";
import { MarkdownPage } from "../MarkdownPage";
import { fileMetadata } from "../page-metadata";

export const metadata = fileMetadata(
  FILES.agents,
  "清水陽平（SilMo）について調べるエージェント向けの指示書です。人間が読んでも動きます。",
);

export default function AgentsPage() {
  return <MarkdownPage file={FILES.agents} />;
}
