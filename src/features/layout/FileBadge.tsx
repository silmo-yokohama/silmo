// 仕様: SCR-common
import { languageOf } from "@/domain/files";

const BADGES = { markdown: "MD", yaml: "YML" };

/** ファイルの種類の印。文字だけで作り、VS Code のアイコンは使わない */
export function FileBadge({ file }: { file: string }) {
  const language = languageOf(file);
  return (
    <span aria-hidden="true" className="file-badge" data-language={language}>
      {BADGES[language]}
    </span>
  );
}
