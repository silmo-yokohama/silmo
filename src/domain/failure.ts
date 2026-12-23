// 仕様: SCR-common, SCR-notfound

/** 読めなかったときの画面に出す文。枠があるときとないときの、両方の画面で使う */
export const LOAD_FAILURE = {
  title: "読み込めませんでした",
  reason: "通信か、データの置き場所で問題が起きています。",
} as const;

/** 失敗したときの、もう一度試すボタン */
export const RETRY = "もう一度試す";

/** ない住所の画面の見出しと、ページの題 */
export const NOT_FOUND = "ファイルが見つかりません";
