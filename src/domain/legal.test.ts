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
    expect(source).toMatch(
      /入力した内容を[^。]*保存(したりはしていません|することもありません)/,
    );
  });

  test("持ち主の Google Cloud につないでいるアプリの説明は書かない", () => {
    expect(source).not.toMatch(/Claude|Google/);
  });
});

describe("アクセス解析の節", () => {
  const section = sectionOf(PRIVACY_SOURCE, "アクセス解析");

  test("使っている2つのサービスと、それぞれの Cookie の有無を書く", () => {
    expect(section).toMatch(/Vercel Web Analytics.*Cookieは使いません/);
    expect(section).toMatch(/Microsoft Clarity.*こちらはCookieを使って/);
  });

  test("Clarity の利用規約で決められた3つを書く", () => {
    expect(section).toMatch(/Microsoftは、.*個人に関する情報を、.*広告/);
    expect(section).toContain(
      "](https://www.microsoft.com/privacy/privacystatement)",
    );
    expect(section).toMatch(/Clarityの記録を止めたいときは/);
  });

  test("打った文字は送らず、文字の数だけが伝わると書く", () => {
    expect(section).toMatch(/入力した文字は、どちらにも送りません/);
    expect(section).toMatch(/文字の数だけは、Clarityに伝わります/);
  });
});

describe("プライバシーポリシーに書くこと", () => {
  test.each([
    ["運営者", ["清水陽平", "個人で運営"], "持ち主の氏名"],
    [
      "お問い合わせでいただく情報",
      ["お名前、メールアドレス、件名、メッセージ"],
      "受け取る項目",
    ],
    ["お問い合わせでいただく情報", ["お返事", "microCMS"], "使いみちと保存先"],
    ["お問い合わせでいただく情報", ["私のメールにも"], "メールでも届くこと"],
    [
      "お問い合わせでいただく情報",
      ["Vercel", "人が送っているかを判定", "IPアドレスごとの送信回数"],
      "ボットの判定と回数",
    ],
    [
      "ターミナルと設定",
      ["お使いのブラウザに保存", "サーバーには送りません"],
      "設定をブラウザの中だけに残すこと",
    ],
    [
      "アクセス解析",
      ["設定で選んだ配色や文字の大きさ", "IPアドレスなどがMicrosoftに送られ"],
      "Clarity に伝わるもの",
    ],
    [
      "アクセス解析",
      ["通信の情報から作った値で見分け", "番号で見分けます"],
      "訪れた人の見分け方",
    ],
    [
      "アクセス解析",
      ["ほかのサイト", "長くても9か月で消えます"],
      "Clarity の Cookie の範囲と、記録の期間",
    ],
    ["サーバーの記録", ["Vercel", "IPアドレス"], "サーバーに残る記録"],
    ["第三者への提供", ["日本国外"], "日本の外で扱われること"],
    [
      "第三者への提供",
      ["同意なしに情報を渡しません", "売ることもありません"],
      "渡さないこと",
    ],
    [
      "確認、訂正、削除",
      ["確認、訂正、削除", "使うのをやめて", "](CONTACT.md)"],
      "本人からの求め",
    ],
  ])("%s: %j（%s）", (title, words) => {
    const section = sectionOf(PRIVACY_SOURCE, title);
    for (const word of words) expect(section).toContain(word);
  });
});

describe("利用規約に書くこと", () => {
  test.each([
    ["サイトの使い方", ["リンクもご自由に", "文章、画像、デザインの無断転載"]],
    [
      "内容について",
      ["まちがい", "予告なく", "公開をやめ", "責任は負いかねます"],
    ],
    ["ターミナルについて", ["本物のコマンドは動かない"]],
  ])("%s: %j", (title, words) => {
    const section = sectionOf(TERMS_SOURCE, title);
    for (const word of words) expect(section).toContain(word);
  });
});

test("情報を渡す相手は、microCMS、Vercel、Microsoft と、メールのサービスだけ", () => {
  expect(sectionOf(PRIVACY_SOURCE, "第三者への提供")).toMatch(
    /^microCMS、Vercel、Microsoftと、メールのやりとりに使うサービスのほかには、/m,
  );
});
