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

const screens = (
  id: string,
  size: { width: number; height: number },
  labels: Record<string, string>,
): readonly Screen[] =>
  Object.entries(labels).map(([name, label]) => ({
    src: `/images/screens/${id}-${name}.png`,
    label,
    ...size,
  }));

/** 画面の画像のある個人開発。`constructor` のような名前を取り違えないように、Map にする */
const SCREENS: ReadonlyMap<string, readonly Screen[]> = new Map([
  [
    "catch-up",
    screens(
      "catch-up",
      { width: 824, height: 1686 },
      { home: "トップ", list: "カテゴリの一覧", article: "記事の要約" },
    ),
  ],
  [
    "recipe-book",
    screens(
      "recipe-book",
      { width: 485, height: 992 },
      { top: "トップ", list: "レシピをさがす", dish: "料理の詳細" },
    ),
  ],
]);

/** 全部の画像。置いてある PNG と同じかを、テストで比べる */
export const ALL_SCREENS = [...SCREENS.values()].flat();

/** 個人開発の画面の画像。なければ空 */
export const projectScreens = (id: string): readonly Screen[] =>
  SCREENS.get(id) ?? [];
