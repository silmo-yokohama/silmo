// 仕様: 全体
import type { ReactNode } from "react";

import { TextLink } from "../TextLink";

export type Entry = {
  href: string;
  /** 題の前に置く、期間や状態 */
  meta: string;
  title: string;
  /** 題の下に足すもの */
  details: ReactNode;
};

/** 1件ずつページのあるものを、縦に並べる。1件のどこを押しても開く */
export function EntryList({ entries }: { entries: readonly Entry[] }) {
  return (
    <ul className="entry-list">
      {entries.map(({ href, meta, title, details }) => (
        <li key={href}>
          <p className="entry-meta">{meta}</p>
          <div>
            <TextLink href={href} className="entry-link">
              {title}
            </TextLink>
            {details}
          </div>
        </li>
      ))}
    </ul>
  );
}
