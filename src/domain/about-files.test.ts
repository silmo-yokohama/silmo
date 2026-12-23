// 仕様: SCR-common, OVW-promises
// 設計: ARC-guards
import { describe, expect, test } from "vitest";

import {
  CONSOLE_NOTE,
  HTML_COMMENT,
  humansTxt,
  securityTxt,
} from "./about-files";

/** 日本では、もう2027年1月1日 */
const BUILT_AT = new Date("2026-12-31T15:00:00.000Z");

describe("security.txt", () => {
  test("お問い合わせの住所、360日後の期限、使える言葉、自分の住所を書く", () => {
    expect(securityTxt(BUILT_AT)).toBe(
      [
        "Contact: https://silmo.jp/contact",
        "Expires: 2027-12-26T15:00:00.000Z",
        "Preferred-Languages: ja",
        "Canonical: https://silmo.jp/.well-known/security.txt",
        "",
      ].join("\n"),
    );
  });
});

describe("humans.txt", () => {
  const text = humansTxt("handle", BUILT_AT);

  test("作った人、サイトとリポジトリの住所、使っている技術がある", () => {
    expect(text).toContain("Developer: handle\n");
    expect(text).toContain("URL: https://silmo.jp\n");
    expect(text).toContain("Source: https://github.com/silmo-yokohama/silmo\n");
    expect(text).toMatch(/^Built with: .*Next\.js/m);
  });

  test("最後に公開した日は、日本の日付にする", () => {
    expect(text).toContain("Last update: 2027-01-01\n");
  });
});

const REPOSITORY = "https://github.com/silmo-yokohama/silmo";

test("HTML のコメントは、リポジトリの住所まで1つのコメントに収まる", () => {
  expect(HTML_COMMENT).toMatch(/^<!--[^>]*-->$/);
  expect(HTML_COMMENT).toContain(REPOSITORY);
});

test("コンソールのひとことで、help とリポジトリの住所を伝える", () => {
  expect(CONSOLE_NOTE).toMatch(/ターミナルで help /);
  expect(CONSOLE_NOTE).toContain(REPOSITORY);
});

test("どれにも、メールアドレスを書かない", () => {
  const texts = [
    securityTxt(BUILT_AT),
    humansTxt("handle", BUILT_AT),
    HTML_COMMENT,
    CONSOLE_NOTE,
  ];
  expect(texts.join("\n")).not.toContain("@");
});
