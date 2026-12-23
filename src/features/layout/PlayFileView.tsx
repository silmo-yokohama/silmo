// 仕様: SCR-play
// 設計: ARC-pages
import { CodeView } from "@/components/ui/code/CodeView";
import { languageOf } from "@/domain/files";
import { playSource } from "@/domain/play-sources";
import type { TerminalData } from "@/domain/terminal/lines";

type Props = { file: string; data: Pick<TerminalData, "sources"> };

/** 住所のない遊びのファイル。プレビューはなく、いつもソースで見せる */
export function PlayFileView({ file, data }: Props) {
  const play = playSource(file, data);
  return play && <CodeView {...play} language={languageOf(file)} />;
}
