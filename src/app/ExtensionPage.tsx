// 仕様: SCR-extensions
// 設計: ARC-layers
import type { ReactNode } from "react";

import { languageOf } from "@/domain/files";
import { ExtensionView } from "@/features/layout/extensions/ExtensionView";

import { requireSource } from "./sources";

type Props = {
  /** ファイルの道筋。`works/ec-renewal.md` の形 */
  file: string;
  /** 題のまとまり */
  head: ReactNode;
  /** 右の欄 */
  side: ReactNode;
  /** 本文 */
  children: ReactNode;
};

/** 業務経歴か個人開発の1件のページ。ソースは、詳細と同じデータから作る */
export async function ExtensionPage({ file, ...view }: Props) {
  return (
    <ExtensionView
      {...view}
      source={await requireSource(file)}
      language={languageOf(file)}
    />
  );
}
