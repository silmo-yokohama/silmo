// 仕様: SCR-legal
import { Markdown } from "@/components/ui/markdown/Markdown";
import { toPath } from "@/domain/files";

import { FilePage } from "./FilePage";

/** 文のリンクは、サイトの中ならファイルの名前、外なら住所で書いてある */
const toHref = (href: string) =>
  href.startsWith("https://") ? href : toPath(href);

/** ソースの Markdown を、そのままプレビューにするページ */
export function LegalPage({ file, source }: { file: string; source: string }) {
  return (
    <FilePage file={file}>
      <Markdown source={source} toHref={toHref} />
    </FilePage>
  );
}
