'use client';
// 仕様: SCR-common
import type { ReactNode } from 'react';

import { CodeView } from '@/components/ui/code/CodeView';
import type { Language } from '@/domain/files';
import type { Origin } from '@/domain/work';

import { useViewMode } from './editor-context';

const NOTES: Record<Exclude<Origin, 'full'>, string> = {
  sample: '見本です。中身は架空で、実在の仕事や記録ではありません。',
  partial:
    '今のサイトのデータから読めた項目だけを出しています。足りない項目は、データを移し替えると出ます。',
};

type Props = {
  source: string;
  language: Language;
  origin?: Origin;
  /** プレビュー。サーバーで描いて渡すので、JavaScript がなくても読める */
  children: ReactNode;
};

/** 開いているファイルの中身。プレビューとソースを切り替える */
export function FileView({ source, language, origin = 'full', children }: Props) {
  const mode = useViewMode();
  return (
    <>
      {origin !== 'full' && <p className="file-note">{NOTES[origin]}</p>}
      {mode === 'source' ? (
        <CodeView source={source} language={language} />
      ) : (
        <article className="preview">{children}</article>
      )}
    </>
  );
}
