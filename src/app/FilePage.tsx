// 仕様: SCR-common
// 設計: ARC-layers
import type { ReactNode } from "react";

import { languageOf } from "@/domain/files";
import { FileView, type PreviewWidth } from "@/features/layout/FileView";

import { getSource } from "./sources";

type Props = {
  /** ツリーのファイルの道筋。`works/README.md` の形 */
  file: string;
  /** 本文の幅 */
  width?: PreviewWidth;
  /** プレビュー */
  children: ReactNode;
};

/** ファイル1つのページ。ソースは、プレビューと同じデータから作る */
export async function FilePage({ file, width, children }: Props) {
  const source = await getSource(file);
  if (source === undefined) throw new Error(`${file} のソースがありません`);
  return (
    <FileView source={source} language={languageOf(file)} width={width}>
      {children}
    </FileView>
  );
}
