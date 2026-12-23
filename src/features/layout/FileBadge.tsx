// 仕様: SCR-common, SCR-settings
import { Icon } from "@/components/ui/Icon";
import { BADGES, FILES, languageOf } from "@/domain/files";

/** ファイルの種類の印。設定だけは、歯車にする */
export function FileBadge({ file }: { file: string }) {
  if (file === FILES.settings) {
    return <Icon name="settings" size={14} className="shrink-0" />;
  }
  const language = languageOf(file);
  return (
    <span aria-hidden="true" className="file-badge" data-language={language}>
      {BADGES[language]}
    </span>
  );
}
