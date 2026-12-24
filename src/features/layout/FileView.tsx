"use client";
// 仕様: SCR-common
// 設計: ARC-pages
import type { ReactNode } from "react";

import type { Language } from "@/domain/files";

import { SourceView } from "./SourceView";
import { useViewMode } from "./view-mode";

type Props = {
  source: string;
  language: Language;
  /** 文の体裁（幅、余白、見出し）を付けるか。拡張機能の一覧だけは、自分で体裁を持つので付けない */
  prose: boolean;
  /** プレビュー。サーバーで描いて渡すので、JavaScript がなくても読める */
  children: ReactNode;
};

/** 開いているファイルの中身。プレビューかソースのどちらかを出す */
export function FileView({ source, language, prose, children }: Props) {
  if (useViewMode() === "source") {
    return <SourceView source={source} language={language} />;
  }
  return prose ? <article className="preview">{children}</article> : children;
}
