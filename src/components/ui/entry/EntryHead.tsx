// 仕様: 全体
import type { ReactNode } from "react";

import { EntryImage, type EntryImageSource } from "./EntryImage";

type Props = {
  image: EntryImageSource;
  /** 題の上に置く、期間や目的 */
  meta: string;
  title: string;
  /** 題の下に足すもの */
  children: ReactNode;
};

/** 1件のページの頭。絵と、題のまとまりを並べる */
export function EntryHead({ image, meta, title, children }: Props) {
  return (
    <header className="entry-head">
      <EntryImage {...image} eager />
      <div>
        <p className="entry-meta">{meta}</p>
        <h1>{title}</h1>
        {children}
      </div>
    </header>
  );
}
