// 仕様: SCR-agents
import { AGENTS_SUMMARY } from "@/domain/agents";
import { FILES } from "@/domain/files";
import { MarkdownPage } from "../MarkdownPage";
import { fileMetadata } from "../page-metadata";

export const metadata = fileMetadata(FILES.agents, AGENTS_SUMMARY);

export default function AgentsPage() {
  return <MarkdownPage file={FILES.agents} />;
}
