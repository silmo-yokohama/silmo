// 仕様: SCR-project
// 設計: DAT-screens

/** アプリの画面の画像1枚。大きさは PNG の点の数 */
export type Screen = {
  src: string;
  /** 何の画面か。画像の下にも出す */
  label: string;
  width: number;
  height: number;
};

/** 画面の画像のある個人開発。画面の名前と下に出す言葉を、並べる順に書く */
const APPS = {
  "catch-up": {
    width: 824,
    height: 1686,
    labels: { home: "トップ", list: "カテゴリの一覧", article: "記事の要約" },
  },
  "recipe-book": {
    width: 485,
    height: 992,
    labels: { top: "トップ", list: "レシピをさがす", dish: "料理の詳細" },
  },
  "dev-automation": {
    width: 485,
    height: 992,
    labels: {
      review: "レビュー結果",
      finding: "行ごとの指摘",
      checks: "PRごとに走る検査",
    },
  },
  silmo: {
    width: 780,
    height: 1596,
    labels: { top: "トップ", terminal: "ターミナル", list: "個人開発の一覧" },
  },
};

/** ID から引く表。`constructor` のような名前を取り違えないように、Map にする */
const SCREENS: ReadonlyMap<string, readonly Screen[]> = new Map(
  Object.entries(APPS).map(([id, { labels, ...size }]) => [
    id,
    Object.entries(labels).map(([name, label]) => ({
      src: `/images/screens/${id}-${name}.png`,
      label,
      ...size,
    })),
  ]),
);

/** 全部の画像。置いてある PNG と同じかを、テストで比べる */
export const ALL_SCREENS = [...SCREENS.values()].flat();

/** 個人開発の画面の画像。なければ空 */
export const projectScreens = (id: string): readonly Screen[] =>
  SCREENS.get(id) ?? [];
