// 仕様: SCR-agents, SCR-legal
// 設計: ARC-layers
import { Markdown } from "@/components/ui/markdown/Markdown";
import { toHref } from "@/domain/files";

import { FilePage } from "./FilePage";
import { getSource } from "./sources";

/** ソースの Markdown を、そのままプレビューにするページ */
export async function MarkdownPage({ file }: { file: string }) {
  const source = await getSource(file);
  return (
    <FilePage file={file}>
      {source && <Markdown source={source} toHref={toHref} />}
    </FilePage>
  );
}
