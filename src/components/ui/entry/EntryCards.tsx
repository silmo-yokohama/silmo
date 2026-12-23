// 仕様: 全体
import type { ReactNode } from "react";

import { TextLink } from "../TextLink";
import { EntryImage, type EntryImageSource } from "./EntryImage";

type Entry = {
  href: string;
  image: EntryImageSource;
  /** 題の上に置く、期間や状態 */
  meta: string;
  title: string;
  /** 題の下に足すもの */
  details: ReactNode;
};

/** 絵の付いた1件ずつを並べる。先頭だけ大きく出す。1件のどこを押しても開く */
export function EntryCards({ entries }: { entries: readonly Entry[] }) {
  return (
    <ul className="entry-cards">
      {entries.map(({ href, image, meta, title, details }, index) => (
        <li key={href}>
          <EntryImage {...image} eager={index === 0} />
          <div>
            <p className="entry-meta">{meta}</p>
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
