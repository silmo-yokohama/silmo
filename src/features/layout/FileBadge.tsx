// 仕様: SCR-common, SCR-extensions, SCR-settings
import { Icon } from "@/components/ui/Icon";
import { BADGES, entryFolderOf, FILES, languageOf } from "@/domain/files";

/** ファイルの種類の印。設定は歯車、業務経歴と個人開発は拡張機能の印にする */
export function FileBadge({ file }: { file: string }) {
  if (file === FILES.settings) {
    return <Icon name="settings" size={14} className="shrink-0" />;
  }
  if (entryFolderOf(file)) {
    return <Icon name="extensions" size={15} className="shrink-0" />;
  }
  const language = languageOf(file);
  return (
    <span aria-hidden="true" className="file-badge" data-language={language}>
      {BADGES[language]}
    </span>
  );
}
