// 仕様: 全体
import type { ReactNode } from "react";

type Props = {
  /** 題の上に置く、期間や目的 */
  meta: string;
  title: string;
  /** 題の下に足すもの */
  children: ReactNode;
};

/** 1件のページの頭 */
export function EntryHead({ meta, title, children }: Props) {
  return (
    <header className="entry-head">
      <p className="entry-meta">{meta}</p>
      <h1>{title}</h1>
      {children}
    </header>
  );
}
