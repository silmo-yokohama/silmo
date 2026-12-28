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

/** 1文を1行にする。前後の改行も付けて、文の頭と終わりで区切って探せるようにする */
const toLines = (sentences: string[]) => `\n${sentences.join("\n")}\n`;

/** 文を、出てくる順に分ける */
const sentencesOf = (source: string): string[] =>
  source.match(/[^。\n]+。?/g) ?? [];

/** 節の文を、出てくる順に1文1行で並べる */
function linesOf(source: string, title: string): string {
  return toLines(sentencesOf(sectionOf(source, title)));
}

/**
 * 仕様書の「書くこと」1つと、それを言い切っている文。
 * 文の一部だけを見ると、条件や主語が変わっても通るので、頭から終わりまでの1文で書く。
 * 「Cookieは使用しません。」のように前の文を受ける文もあるので、続けて並んでいることも見る
 */
type Item = [item: string, title: string, sentences: string[]];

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
    // 学習の記録は1件もなければ消えるので、消えていても指すファイルがあるかを見る
    const files = listFiles([], [], false);
    const links = [...source.matchAll(/\]\(([^)]+)\)/g)]
      .map(([, href = ""]) => href)
      .filter((href) => !href.startsWith("https://"));
    expect(links.length).toBeGreaterThan(0);
    for (const link of links)
      expect(findByPath(files, toHref(link) ?? ""), link).toBeDefined();
  });

  test("最後に、制定日と最終更新日を出す", () => {
    expect(source).toMatch(
      /\n\n制定日：\d{4}年\d{1,2}月\d{1,2}日\n最終更新日：\d{4}年\d{1,2}月\d{1,2}日\n$/,
    );
  });

  test("持ち主の Google Cloud につないでいるアプリの説明は書かない", () => {
    expect(source).not.toMatch(/Claude|Google/);
  });

  test("本文の文は、どれも「です・ます」の形で終わる", () => {
    const body = source
      .split("\n")
      .filter((line) => !/^(?:#|制定日：|最終更新日：)/.test(line))
      .join("\n");
    const sentences = sentencesOf(body);
    expect(sentences.length).toBeGreaterThan(0);
    expect(
      sentences.filter(
        (sentence) => !/(?:です|ます|ません|ください)。$/.test(sentence),
      ),
    ).toEqual([]);
  });

  test("持ち主を「運営者」、サイトを「当サイト」と書き、問いかけや呼びかけで終わらない", () => {
    expect(source).not.toMatch(/私|当方|こちら|このサイト/);
    expect(source).not.toMatch(
      /(?:です|ます|ません|でした|ました)(?:か|よ|ね|よね)[。？！\n]/,
    );
    expect(source).not.toMatch(/どうぞ/);
  });
});

const PRIVACY_ITEMS: Item[] = [
  ["運営者", "運営者", ["清水陽平（SilMo）が、個人で運営しています。"]],
  [
    "問い合わせで受け取る項目と使いみち",
    "お問い合わせで取得する情報",
    [
      "お名前、メールアドレス、件名、メッセージを取得します。",
      "取得した情報は、内容の確認と返信、その後のやりとりに利用します。",
    ],
  ],
  [
    "問い合わせの置き場所、メール、残す期間",
    "お問い合わせで取得する情報",
    [
      "保存先は、microCMSというサービスです。",
      "届いた内容は、運営者のメールにも送信されます。",
      "保存期間は定めていないため、削除をご希望の場合は、下記の「確認、訂正、削除」に記載した方法でご連絡ください。",
    ],
  ],
  [
    "ボットの判定と、IP アドレスごとの回数",
    "お問い合わせで取得する情報",
    [
      "スパム対策として、VercelのBotIDで人による送信かどうかを判定し、IPアドレスごとの送信回数も数えています。",
      "判定に使用した情報とIPアドレスは、お問い合わせの内容と一緒には保存していません。",
    ],
  ],
  [
    "ターミナル",
    "ターミナルと設定",
    [
      "画面下部のターミナルはダミーです。",
      "入力された内容を、運営者は収集も保存もしていません。",
      "ページを再読み込みするか閉じると、入力された内容は消えます。",
    ],
  ],
  [
    "設定",
    "ターミナルと設定",
    [
      "設定画面で選択した配色や文字の大きさなどは、お使いのブラウザに保存されます。",
      "当サイトのサーバーには送信しません。",
    ],
  ],
  [
    "Vercel Web Analytics の、Cookie、送る情報、見分け方",
    "アクセス解析",
    [
      "どのページが閲覧されているかを把握するために、Vercel Web Analyticsを利用しています。",
      "Cookieは使用しません。",
      "閲覧されたページと日時、参照元、ブラウザや端末の種類、おおまかな地域を、Vercelが集計しています。",
      "同じ人の訪問かどうかは、通信の情報から作成した値で識別しており、その値は24時間で破棄されます。",
      "詳しくは[Vercelの説明（英語）](https://vercel.com/docs/analytics/privacy-policy)をご覧ください。",
    ],
  ],
  [
    "Clarity の、使いみち、Cookie、見分け方",
    "アクセス解析",
    [
      "画面の利用状況を把握し、使いにくい箇所を改善するために、Microsoft Clarityも利用しています。",
      "ClarityはCookieを使用して、同じブラウザからの訪問を番号で識別します。",
    ],
  ],
  [
    "Clarity に送る情報と、持ち主が見られる期間",
    "アクセス解析",
    [
      "閲覧されたページ、クリックやスクロール、マウスの動き、設定で選択した配色や文字の大きさ、ブラウザや端末の種類、IPアドレスなどがMicrosoftに送信されます。",
      "おおまかな地域も、IPアドレスから割り出されます。",
      "画面での動きは、運営者が後から録画のように再生して確認できます。",
      "運営者が確認できる記録は、長くても9か月で消去されます。",
    ],
  ],
  [
    "Microsoft が個人に関する情報を受け取り、広告にも使うこと",
    "アクセス解析",
    [
      "Microsoftは、Clarityで取得した個人に関する情報を、広告のサービス（Microsoft Advertising）や、製品とサービスの改善などにも利用します。",
      "訪問者に合わせた広告を表示するために利用することもあります。",
      "ほかのサイトを閲覧したときと同じブラウザかどうかを、MicrosoftがCookieで識別することもあります。",
    ],
  ],
  [
    "Microsoft の声明へのリンク",
    "アクセス解析",
    [
      "詳しくは[Microsoftのプライバシーに関する声明](https://www.microsoft.com/privacy/privacystatement)をご覧ください。",
    ],
  ],
  [
    "Clarity の記録を止める方法",
    "アクセス解析",
    [
      "Clarityの記録を停止したい場合は、Firefoxなどの対応しているブラウザであれば、Global Privacy Control（GPC）という設定を有効にしてください。",
      "ほかのブラウザについては、[Clarityのよくある質問（英語）](https://learn.microsoft.com/en-us/clarity/faq)に停止の手続きが記載されています。",
      "ただし、Safariのように、ほかのサイトのCookieをブロックしているブラウザでは、正しく機能しないことがあります。",
      "Cookieのみであれば、ブラウザの設定でも停止できます。",
    ],
  ],
  [
    "名前や連絡先は分からないこと",
    "アクセス解析",
    ["どちらの記録を確認しても、訪問者のお名前や連絡先は分かりません。"],
  ],
  [
    "打った文字は送らず、文字の数だけが送られること",
    "アクセス解析",
    [
      "お問い合わせフォームやターミナルなど、当サイトで入力された文字は、どちらにも送信しません。",
      "ただし、文字の数だけはClarityに送信されます。",
    ],
  ],
  [
    "サーバーの記録",
    "サーバーの記録",
    [
      "当サイトはVercelで動作しています。",
      "IPアドレス、アクセスした日時、ブラウザの種類などは、Vercelに記録されることがあります。",
      "不具合や迷惑なアクセスを調査する場合は、運営者も記録を確認します。",
    ],
  ],
  [
    "渡し先と、渡さないこと",
    "第三者への提供",
    [
      "microCMS、Vercel、Microsoftと、メールのやりとりに利用するサービスのほかには、法律で求められた場合を除いて、ご本人の同意なしに情報を渡しません。",
      "販売することもありません。",
    ],
  ],
  [
    "日本の外で扱われること",
    "第三者への提供",
    [
      "VercelとMicrosoftは米国の会社です。",
      "この2社やメールのサービスでは、情報が日本国外のサーバーで取り扱われることがあります。",
    ],
  ],
  [
    "本人からの求め",
    "確認、訂正、削除",
    [
      "お問い合わせで取得した情報の確認、訂正、削除、利用の停止をご希望の場合は、[お問い合わせフォーム](CONTACT.md)からご連絡ください。",
      "ご本人であることを確認できた場合に対応します。",
    ],
  ],
];

const TERMS_ITEMS: Item[] = [
  [
    "見ることとリンクは自由、無断転載は断る",
    "サイトの利用",
    [
      "閲覧とリンクは自由です。",
      "文章、画像、デザインの無断転載はご遠慮ください。",
    ],
  ],
  [
    "内容の断り",
    "内容について",
    [
      "掲載する内容は作成時に確認していますが、誤りや古くなった内容が残っていることもあります。",
      "当サイトの内容を利用して問題が生じた場合でも、責任は負いかねます。",
      "予告なく内容を変更したり、公開を終了したりすることもあります。",
    ],
  ],
  [
    "ターミナル",
    "ターミナルについて",
    [
      "画面下部のターミナルは、見た目と動きを模したダミーです。",
      "本物のコマンドは動作しないため、何を入力しても壊れることはありません。",
      "入力された内容を保存することもありません。",
    ],
  ],
];

test.each(PRIVACY_ITEMS)(
  "プライバシーポリシーに書くこと: %s",
  (_, title, sentences) => {
    expect(linesOf(PRIVACY_SOURCE, title)).toContain(toLines(sentences));
  },
);

test.each(TERMS_ITEMS)("利用規約に書くこと: %s", (_, title, sentences) => {
  expect(linesOf(TERMS_SOURCE, title)).toContain(toLines(sentences));
});
