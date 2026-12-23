// 仕様: SCR-common
// 設計: ARC-pages
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { cardText, type ShareCard } from "@/domain/share";

import { ShareImage } from "./ShareImage";

const CARDS: Record<string, ShareCard> = {
  題の画像: {
    file: "works/a.md",
    heading: { kind: "title", text: "題の文字" },
    facts: [
      { name: "period", value: "2024-04 → 現在" },
      { name: "role", value: "開発" },
    ],
  },
  絵の画像: {
    file: "README.md",
    heading: { kind: "art", text: "|_|\n/_\\" },
    facts: [{ name: "name", value: "見本 太郎" }],
  },
};

test.each(Object.entries(CARDS))(
  "%s に描く文字は、全部フォントに頼む。文字の欠けた画像にしないため",
  (_name, card) => {
    const drawn = renderToStaticMarkup(<ShareImage card={card} />).replace(
      /<[^>]+>/g,
      "",
    );
    const asked = cardText(card);
    expect([...drawn].filter((letter) => !asked.includes(letter))).toEqual([]);
  },
);

test("入りきらない文の終わりに付く「…」も、フォントに頼む", () => {
  for (const card of Object.values(CARDS)) {
    expect(cardText(card)).toContain("…");
  }
});
