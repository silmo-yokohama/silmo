// 仕様: SCR-legal, SCR-common
import { describe, expect, test } from "vitest";

import { listFiles } from "./files";
import { PRIVACY_SOURCE, TERMS_SOURCE } from "./legal";

/** 見出しの名前から、その節の文を取り出す */
function sectionOf(source: string, title: string): string {
  const section = source
    .split(/^## /m)
    .find((part) => part.startsWith(`${title}\n`));
  if (!section) throw new Error(`「${title}」の節がありません`);
  return section;
}

describe.each([
  ["PRIVACY.md", PRIVACY_SOURCE],
  ["TERMS.md", TERMS_SOURCE],
])("%s", (_, source) => {
  test("英字と日本語の間に、半角の空白を入れない", () => {
    const text = source.replaceAll(/^#+ /gm, "");
    const japanese =
      "[\\p{Script=Hiragana}\\p{Script=Katakana}\\p{Script=Han}ー、。]";
    expect(
      text.match(new RegExp(`.{0,5}(?:${japanese} | ${japanese}).{0,5}`, "gu")),
    ).toBeNull();
  });

  test("サイトの中へのリンクは、ツリーにあるファイルを指す", () => {
    const files = listFiles([], []).map(({ file }) => file);
    const links = [...source.matchAll(/\]\(([^)]+)\)/g)]
      .map(([, href = ""]) => href)
      .filter((href) => !href.startsWith("https://"));
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) expect(files).toContain(link);
  });

  test("最後に、制定日と最終更新日を出す", () => {
    expect(source).toMatch(/\n\n制定日：.+\n最終更新日：.+\n$/);
  });

  test("ターミナルはダミーで、入力した内容を保存しないと書く", () => {
    expect(source).toMatch(/ターミナル.*ダミーです/);
    expect(source).toMatch(/入力した内容を.*保存/);
  });

  test("持ち主の Google Cloud につないでいるアプリの説明は書かない", () => {
    expect(source).not.toMatch(/Claude|Google/);
  });
});

describe("アクセス解析の節", () => {
  const section = sectionOf(PRIVACY_SOURCE, "アクセス解析");

  test("使っている2つのサービスを書く", () => {
    expect(section).toContain("Vercel Web Analytics");
    expect(section).toContain("Microsoft Clarity");
  });

  test("Clarity の利用規約で決められた3つを書く", () => {
    expect(section).toMatch(/Microsoftは、.*個人に関する情報を、.*広告/);
    expect(section).toContain(
      "](https://www.microsoft.com/privacy/privacystatement)",
    );
    expect(section).toMatch(/Clarityの記録を止める方法/);
  });

  test("打った文字は送らず、文字の数だけが伝わると書く", () => {
    expect(section).toMatch(/入力した文字は、どちらにも送りません/);
    expect(section).toMatch(/文字の数だけは、Clarityに伝わります/);
  });
});

test("情報を渡す相手は、microCMS、Vercel、Microsoft と、メールのサービスだけ", () => {
  expect(sectionOf(PRIVACY_SOURCE, "第三者への提供")).toMatch(
    /^microCMS、Vercel、Microsoftと、メールのやりとりに使うサービスのほかには、/m,
  );
});
