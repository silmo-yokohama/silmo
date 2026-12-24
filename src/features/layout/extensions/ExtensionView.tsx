"use client";
// 仕様: SCR-extensions
// 設計: ARC-layers
import type { ReactNode } from "react";

import type { Language, ViewMode } from "@/domain/files";

import { SourceView } from "../SourceView";
import { useSetViewMode, useViewMode } from "../view-mode";

const TABS: [ViewMode, string][] = [
  ["preview", "詳細"],
  ["source", "ソース"],
];

type Props = {
  /** 題のまとまり */
  head: ReactNode;
  /** 右の欄 */
  side: ReactNode;
  source: string;
  language: Language;
  /** 本文。サーバーで描いて渡すので、JavaScript がなくても読める */
  children: ReactNode;
};

/** 業務経歴か個人開発の1件を、拡張機能の詳細に見せる器。中身は `src/app/` のページが入れる */
export function ExtensionView(props: Props) {
  const { head, side, source, language, children } = props;
  const mode = useViewMode();
  const setMode = useSetViewMode();
  return (
    <article className="extension-view">
      {head}
      <div role="group" aria-label="表示の切り替え" className="extension-tabs">
        {TABS.map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={mode === value}
            onClick={() => setMode(value)}
          >
            {label}
          </button>
        ))}
      </div>
      {mode === "source" ? (
        <SourceView source={source} language={language} />
      ) : (
        <div className="extension-body">
          <div className="extension-main">{children}</div>
          <aside className="extension-side">{side}</aside>
        </div>
      )}
    </article>
  );
}
