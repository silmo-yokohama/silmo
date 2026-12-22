'use client';
// 仕様: SCR-common
import type { ViewMode } from './editor-context';

const LABELS: Record<ViewMode, string> = { preview: 'プレビュー', source: 'ソース' };

/** プレビューとソースの切り替え */
export function ModeSwitch(props: {
  mode: ViewMode;
  onChange: (mode: ViewMode) => void;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label="表示の切り替え"
      className={`flex shrink-0 items-center gap-0.5 ${props.className ?? ''}`}
    >
      {(Object.keys(LABELS) as ViewMode[]).map((mode) => (
        <button
          key={mode}
          type="button"
          aria-pressed={props.mode === mode}
          onClick={() => props.onChange(mode)}
          className="mode-button"
        >
          {LABELS[mode]}
        </button>
      ))}
    </div>
  );
}
