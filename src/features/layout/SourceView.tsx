'use client';
// 仕様: SCR-common, SCR-settings
import { CodeView } from '@/components/ui/code/CodeView';
import type { Language, Problem } from '@/domain/files';
import { reindent } from '@/domain/indent';

import { useSettings } from './settings-store';

/** 開いているファイルのソース。字下げは、見る人が選んだ幅にそろえる */
export function SourceView(props: {
  source: string;
  language: Language;
  problems?: readonly Problem[];
}) {
  const { source, language, problems } = props;
  const { indent } = useSettings();
  // Markdown の行の頭の空白は、字下げとは限らない。エラーを見せるファイルは、崩れたまま出す
  const fixed = language === 'markdown' || problems;
  return (
    <CodeView
      source={fixed ? source : reindent(source, indent)}
      language={language}
      problems={problems}
    />
  );
}
