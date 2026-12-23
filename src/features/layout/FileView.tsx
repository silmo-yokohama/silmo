"use client";
// 仕様: SCR-common
// 設計: ARC-pages
import type { ReactNode } from "react";

import { CodeView } from "@/components/ui/code/CodeView";
import type { Language } from "@/domain/files";

import { useViewMode } from "./view-mode";

type Props = {
  source: string;
  language: Language;
  /** プレビュー。サーバーで描いて渡すので、JavaScript がなくても読める */
  children: ReactNode;
};

/** 開いているファイルの中身。プレビューかソースのどちらかを出す */
export function FileView({ source, language, children }: Props) {
  return useViewMode() === "source" ? (
    <CodeView source={source} language={language} />
  ) : (
    <article className="preview">{children}</article>
  );
}
