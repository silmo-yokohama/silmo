// 仕様: SCR-legal, SCR-common
import { describe, expect, test } from "vitest";

import { findByPath, listFiles, toHref } from "./files";
import { PRIVACY_SOURCE, TERMS_SOURCE } from "./legal";

/** 見出しの名前から、その節の文を取り出す */
function sectionOf(source: string, title: string): string {
  const section = source
    .split(/^## /m)
    .find((part) => part.startsWith(`${title}\n`));
  if (!section) throw new Error(`「${title}」の節がありません`);
  return section;
}

/**
 * 仕様書の「書くこと」1つと、それを言い切っている文。
 * 言葉だけを見ると、意味が逆の文でも通るので、文の終わりまで書く
 */
type Item = [item: string, title: string, phrases: string[]];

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

  test("サイトの中へのリンクは、サイトにあるファイルを指す", () => {
    const files = listFiles([], []);
    const links = [...source.matchAll(/\]\(([^)]+)\)/g)]
      .map(([, href = ""]) => href)
      .filter((href) => !href.startsWith("https://"));
    expect(links.length).toBeGreaterThan(0);
    for (const link of links)
      expect(findByPath(files, toHref(link)), link).toBeDefined();
  });

  test("最後に、制定日と最終更新日を出す", () => {
    expect(source).toMatch(/\n\n制定日：.+\n最終更新日：.+\n$/);
  });

  test("持ち主の Google Cloud につないでいるアプリの説明は書かない", () => {
    expect(source).not.toMatch(/Claude|Google/);
  });
});

const PRIVACY_ITEMS: Item[] = [
  ["運営者", "運営者", ["清水陽平", "個人で運営しています。"]],
  [
    "問い合わせで受け取る項目と使いみち",
    "お問い合わせでいただく情報",
    [
      "お名前、メールアドレス、件名、メッセージをいただいています。",
      "お返事、その後のやりとりに使います。",
    ],
  ],
  [
    "問い合わせの置き場所、メール、残す期間",
    "お問い合わせでいただく情報",
    [
      "保存先は、microCMSというサービスです。",
      "私のメールにも送られます。",
      "残しておく期限は決めていないので、",
    ],
  ],
  [
    "ボットの判定と、IP アドレスごとの回数",
    "お問い合わせでいただく情報",
    [
      "VercelのBotIDで人が送っているかを判定し、",
      "IPアドレスごとの送信回数も数えています。",
      "お問い合わせの内容と一緒には保存していません。",
    ],
  ],
  [
    "ターミナル",
    "ターミナルと設定",
    ["ターミナルはダミーです。", "集めたり保存したりはしていません。"],
  ],
  [
    "設定",
    "ターミナルと設定",
    ["お使いのブラウザに保存しています。", "サーバーには送りません。"],
  ],
  [
    "Vercel Web Analytics の、Cookie、送る情報、見分け方",
    "アクセス解析",
    [
      "どのページが見られているかを、Vercel Web Analyticsで調べています。Cookieは使いません。",
      "見たページと日時、どこから来たか、ブラウザや端末の種類、おおまかな地域を、Vercelが集計しています。",
      "通信の情報から作った値で見分けていて、その値は24時間で捨てられます。",
    ],
  ],
  [
    "Clarity の、使いみち、Cookie、見分け方",
    "アクセス解析",
    [
      "使いにくい所を直すために、Microsoft Clarityも使っています。",
      "こちらはCookieを使って、同じブラウザからの訪問を番号で見分けます。",
    ],
  ],
  [
    "Clarity に送る情報と、持ち主が見られる期間",
    "アクセス解析",
    [
      "見たページ、クリックやスクロール、マウスの動き、設定で選んだ配色や文字の大きさ、ブラウザや端末の種類、IPアドレスなどがMicrosoftに送られます。",
      "画面での動きは、私があとから録画のように再生して見られます。",
      "私が見られる記録は、長くても9か月で消えます。",
    ],
  ],
  [
    "Microsoft が個人に関する情報を受け取り、広告にも使うこと",
    "アクセス解析",
    [
      "Microsoftは、Clarityで受け取った個人に関する情報を、広告のサービス（Microsoft Advertising）や、製品とサービスの改善などにも使います。",
      "広告を出すために使うこともあります。",
      "ほかのサイトを見たときと同じブラウザかどうかを、MicrosoftがCookieで見分けることもあります。",
    ],
  ],
  [
    "Microsoft の声明へのリンク",
    "アクセス解析",
    ["](https://www.microsoft.com/privacy/privacystatement)をご覧ください。"],
  ],
  [
    "Clarity の記録を止める方法",
    "アクセス解析",
    [
      "Global Privacy Control（GPC）という設定をオンにしてください。",
      "](https://learn.microsoft.com/en-us/clarity/faq)に停止の手続きがあります。",
      "ほかのサイトのCookieを止めているブラウザでは、うまく働かないことがあります。",
      "Cookieだけなら、ブラウザの設定でも止められます。",
    ],
  ],
  [
    "名前や連絡先は分からないこと",
    "アクセス解析",
    ["どちらの記録を見ても、訪れた人のお名前や連絡先は分かりません。"],
  ],
  [
    "打った文字は送らず、文字の数だけが送られること",
    "アクセス解析",
    [
      "このサイトで入力した文字は、どちらにも送りません。",
      "文字の数だけは、Clarityに伝わります。",
    ],
  ],
  [
    "サーバーの記録",
    "サーバーの記録",
    [
      "このサイトはVercelで動いています。",
      "IPアドレス、アクセスした日時、ブラウザの種類などは、Vercelに記録されることがあります。",
    ],
  ],
  [
    "渡し先と、渡さないこと",
    "第三者への提供",
    [
      "microCMS、Vercel、Microsoftと、メールのやりとりに使うサービスのほかには、法律で求められた場合を除いて、ご本人の同意なしに情報を渡しません。",
      "売ることもありません。",
    ],
  ],
  [
    "日本の外で扱われること",
    "第三者への提供",
    [
      "VercelとMicrosoftは米国の会社です。",
      "この2社やメールのサービスでは、情報が日本国外のサーバーで扱われることがあります。",
    ],
  ],
  [
    "本人からの求め",
    "確認、訂正、削除",
    [
      "確認、訂正、削除や、使うのをやめてほしいというご希望は、[お問い合わせフォーム](CONTACT.md)からご連絡ください。",
      "ご本人だと確認できたら対応します。",
    ],
  ],
];

const TERMS_ITEMS: Item[] = [
  [
    "見ることとリンクは自由、無断転載は断る",
    "サイトの使い方",
    [
      "自由にご覧ください。",
      "リンクもご自由にどうぞ。",
      "文章、画像、デザインの無断転載はご遠慮ください。",
    ],
  ],
  [
    "内容の断り",
    "内容について",
    [
      "まちがいや、古くなった内容が残っていることもあります。",
      "責任は負いかねます。",
      "予告なく内容を変えたり、公開をやめたりすることもあります。",
    ],
  ],
  [
    "ターミナル",
    "ターミナルについて",
    [
      "まねたダミーです。",
      "本物のコマンドは動かないので、",
      "入力した内容を保存することもありません。",
    ],
  ],
];

test.each(PRIVACY_ITEMS)(
  "プライバシーポリシーに書くこと: %s",
  (_, title, phrases) => {
    const section = sectionOf(PRIVACY_SOURCE, title);
    for (const phrase of phrases) expect(section).toContain(phrase);
  },
);

test.each(TERMS_ITEMS)("利用規約に書くこと: %s", (_, title, phrases) => {
  const section = sectionOf(TERMS_SOURCE, title);
  for (const phrase of phrases) expect(section).toContain(phrase);
});
