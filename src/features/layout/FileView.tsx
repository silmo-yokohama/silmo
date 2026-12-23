"use client";
// 仕様: SCR-common
// 設計: ARC-pages
import type { ReactNode } from "react";

import { CodeView } from "@/components/ui/code/CodeView";
import type { Language } from "@/domain/files";

import { useViewMode } from "./view-mode";

/** `text` は文だけのページ、`entry` は絵の付いた1件、`list` は絵の付いた一覧 */
export type PreviewWidth = "text" | "entry" | "list";

type Props = {
  source: string;
  language: Language;
  /** 本文の幅。絵を並べるページだけ広げる */
  width?: PreviewWidth | undefined;
  /** プレビュー。サーバーで描いて渡すので、JavaScript がなくても読める */
  children: ReactNode;
};

/** 開いているファイルの中身。プレビューかソースのどちらかを出す */
export function FileView({
  source,
  language,
  width = "text",
  children,
}: Props) {
  return useViewMode() === "source" ? (
    <CodeView source={source} language={language} />
  ) : (
    <article className="preview" data-width={width}>
      {children}
    </article>
  );
}
