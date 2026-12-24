// 仕様: SCR-works, SCR-projects
// 設計: ARC-pages
import type { ReactNode } from "react";

import { EMPTY_NOTE } from "@/domain/documents";
import { ENTRY_GROUPS, type EntryFolder, FILES } from "@/domain/files";
import { ExtensionList } from "@/features/layout/extensions/ExtensionList";

import { getExtensions } from "./extensions";
import { FilePage } from "./FilePage";

type Props = {
  folder: EntryFolder;
  /** 最初は閉じておくまとまり */
  folded?: readonly EntryFolder[];
  /** 並び順の1件目の詳細。1件もなければ渡さない */
  children: ReactNode;
};

/** 一覧のページ。サーバーは画面の幅を知らないので、スマホ用の一覧と PC 用の1件目の詳細を両方描き、片方を隠す */
export async function EntryListPage({ folder, folded = [], children }: Props) {
  const label = ENTRY_GROUPS[folder];
  return (
    <>
      <div className="md:hidden">
        <FilePage file={FILES[folder]} prose={false}>
          <h1 className="sr-only">{label}</h1>
          <ExtensionList extensions={await getExtensions()} folded={folded} />
        </FilePage>
      </div>
      <div className="max-md:hidden">
        {children ?? (
          <article className="preview">
            <h1>{label}</h1>
            <p>{EMPTY_NOTE}</p>
          </article>
        )}
      </div>
    </>
  );
}
