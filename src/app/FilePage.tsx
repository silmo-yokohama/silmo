// 仕様: SCR-common
// 設計: ARC-layers
import type { ReactNode } from "react";

import { languageOf } from "@/domain/files";
import { FileView } from "@/features/layout/FileView";

import { requireSource } from "./sources";

type Props = {
  /** ツリーのファイルの道筋。`works/README.md` の形 */
  file: string;
  /** 文の体裁を付けるか */
  prose?: boolean;
  /** プレビュー */
  children: ReactNode;
};

/** ファイル1つのページ。ソースは、プレビューと同じデータから作る */
export async function FilePage({ file, prose = true, children }: Props) {
  return (
    <FileView
      source={await requireSource(file)}
      language={languageOf(file)}
      prose={prose}
    >
      {children}
    </FileView>
  );
}
