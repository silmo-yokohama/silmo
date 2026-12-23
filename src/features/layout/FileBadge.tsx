// 仕様: SCR-common
import { BADGES, languageOf } from "@/domain/files";

/** ファイルの種類の印 */
export function FileBadge({ file }: { file: string }) {
  const language = languageOf(file);
  return (
    <span aria-hidden="true" className="file-badge" data-language={language}>
      {BADGES[language]}
    </span>
  );
}
