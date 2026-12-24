// 仕様: SCR-works, SCR-projects
// 設計: ARC-pages
import type { ReactNode } from "react";

import { EMPTY_NOTE } from "@/domain/documents";
import { firstOf } from "@/domain/extensions";
import { ENTRY_GROUPS, type EntryFolder, FILES } from "@/domain/files";
import { ExtensionList } from "@/features/layout/extensions/ExtensionList";

import { getExtensions } from "./extensions";
import { FilePage } from "./FilePage";

type Props = {
  folder: EntryFolder;
  /** 最初は閉じておくまとまり */
  folded?: readonly EntryFolder[];
  /** 1件の詳細を描く。PC の本文に出す1件目に使う */
  detail: (id: string) => Promise<ReactNode>;
};

/** 一覧のページ。サーバーは画面の幅を知らないので、スマホ用の一覧と PC 用の1件目の詳細を両方描き、片方を隠す */
export async function EntryListPage({ folder, folded = [], detail }: Props) {
  const label = ENTRY_GROUPS[folder];
  const extensions = await getExtensions();
  const first = firstOf(extensions, FILES[folder]);
  return (
    <>
      <div className="md:hidden">
        <FilePage file={FILES[folder]} prose={false}>
          <h1 className="sr-only">{label}</h1>
          <ExtensionList extensions={extensions} folded={folded} />
        </FilePage>
      </div>
      <div className="max-md:hidden">
        {first ? (
          await detail(first.id)
        ) : (
          <article className="preview">
            <h1>{label}</h1>
            <p>{EMPTY_NOTE}</p>
          </article>
        )}
      </div>
    </>
  );
}
