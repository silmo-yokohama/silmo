// 仕様: SCR-common
import { Icon } from '@/components/ui/Icon';
import { languageOf } from '@/domain/files';
import { SETTINGS_FILE } from '@/domain/settings';

const BADGES = {
  markdown: { text: 'MD', className: 'text-file-md' },
  yaml: { text: 'YML', className: 'text-file-yml' },
  json: { text: '{ }', className: 'text-file-yml' },
  python: { text: 'PY', className: 'text-file-py' },
  docker: { text: 'DOC', className: 'text-file-docker' },
  typescript: { text: 'TS', className: 'text-file-ts' },
  text: { text: 'GIT', className: 'text-muted' },
} as const;

/** ファイルの種類の印。文字だけで作り、ほかのエディタのアイコンは使わない */
export function FileBadge({ file }: { file: string }) {
  if (file === SETTINGS_FILE) return <Icon name="settings" size={14} className="shrink-0" />;
  const { text, className } = BADGES[languageOf(file)];
  return (
    <span aria-hidden="true" className={`w-6 shrink-0 text-[10px] font-semibold ${className}`}>
      {text}
    </span>
  );
}
