// 仕様: SCR-common
// 設計: ARC-pages
import { isValidElement, type ReactNode } from "react";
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

/** 描いた部品の木をたどって、出る文字だけを集める */
function textOf(node: ReactNode): string {
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (typeof node === "string" || typeof node === "number") return `${node}`;
  if (!isValidElement<{ children?: ReactNode }>(node)) return "";
  const { type, props } = node;
  return typeof type === "function"
    ? textOf((type as (props: object) => ReactNode)(props))
    : textOf(props.children);
}

test.each(Object.entries(CARDS))(
  "%s に描く文字は、全部フォントに頼む。文字の欠けた画像にしないため",
  (_name, card) => {
    const drawn = textOf(<ShareImage card={card} />);
    expect(drawn).toContain(card.heading.text);
    const asked = cardText(card);
    expect([...drawn].filter((letter) => !asked.includes(letter))).toEqual([]);
  },
);

test("入りきらない文の終わりに付く「…」も、フォントに頼む", () => {
  for (const card of Object.values(CARDS)) {
    expect(cardText(card)).toContain("…");
  }
});
