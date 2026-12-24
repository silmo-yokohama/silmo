// 仕様: SCR-extensions, SCR-works, SCR-projects
// 設計: DAT-eyecatch
import { CAREER_IDS } from "./career-ids";

/** アイキャッチの絵1枚。大きさは PNG の点の数 */
export type Eyecatch = {
  src: string;
  width: number;
  height: number;
  /** 点を大きく広げて見せる絵か。画面の画像を入れた絵は、ふつうの写真と同じに縮める */
  pixelated: boolean;
};

/** 点で描いた絵の大きさ */
const DOTS = { width: 128, height: 72 };

const dots = (src: string): Eyecatch => ({ src, ...DOTS, pixelated: true });

/** 前の ID から今の ID を引く表。`constructor` のような名前を取り違えないように、Map にする */
const NOW_IDS: ReadonlyMap<string, string> = new Map(
  Object.entries(CAREER_IDS),
);

/** 絵のある業務経歴 */
const WORKS: ReadonlySet<string> = new Set([
  ...NOW_IDS.values(),
  // 対応表にない、新しく足した業務経歴の ID は、ここに並べる
]);

/** 絵のある個人開発 */
const PROJECTS: ReadonlyMap<string, Eyecatch> = new Map([
  [
    "mpoop3dpq",
    {
      src: "/images/projects/mpoop3dpq.png",
      width: 768,
      height: 432,
      pixelated: false,
    },
  ],
  ["catch-up", dots("/images/projects/catch-up.png")],
  ["recipe-book", dots("/images/projects/recipe-book.png")],
  ["dev-automation", dots("/images/projects/dev-automation.png")],
]);

/** 絵のある ID。置いてある PNG と同じかを、テストで比べる */
export const EYECATCH_IDS = {
  works: [...WORKS],
  projects: [...PROJECTS.keys()],
};

/** 小さいアイコンにする、絵の中の正方形の所。左上の点の位置と、1辺の点の数 */
export type EyecatchIcon = {
  src: string;
  x: number;
  y: number;
  size: number;
  /** 元の絵の大きさ */
  picture: { width: number; height: number };
};

/** 真ん中。切り取る所を決めていない絵は、ここを見せる */
const CENTER = {
  x: (DOTS.width - DOTS.height) / 2,
  y: 0,
  size: DOTS.height,
};

/** 何の仕事や個人開発かが分かる物が写っている所。絵の名前（前の ID ではなく、今の ID）で引く */
const ICONS: ReadonlyMap<string, typeof CENTER> = new Map([
  ["agent-support-tool", { x: 82, y: 1, size: 46 }],
  ["ec-operation", { x: 58, y: 14, size: 56 }],
  ["spec-simulator", { x: 9, y: 16, size: 50 }],
  ["sales-support-app", { x: 5, y: 4, size: 60 }],
  ["internal-portal", { x: 72, y: 10, size: 54 }],
  ["programming-teacher", { x: 70, y: 8, size: 56 }],
  ["corporate-site", { x: 28, y: 3, size: 66 }],
  ["engineer-dispatch", { x: 27, y: 5, size: 60 }],
  ["excel-tool", { x: 30, y: 10, size: 52 }],
  ["finance-system", { x: 11, y: 0, size: 72 }],
  ["catch-up", { x: 34, y: 1, size: 68 }],
  ["recipe-book", { x: 61, y: 1, size: 64 }],
  ["dev-automation", { x: 38, y: 0, size: 62 }],
]);

/** 見せる所を決めた絵の名前。絵があるかを、テストで比べる */
export const ICON_IDS = [...ICONS.keys()];

const nowId = (id: string) => NOW_IDS.get(id) ?? id;

/** 業務経歴の絵。前の ID のままでも、対応表を通して探す。なければ共通の絵にする */
export function workEyecatch(id: string): Eyecatch {
  const name = nowId(id);
  return dots(
    WORKS.has(name) ? `/images/works/${name}.png` : "/images/works.png",
  );
}

/** 個人開発の絵。なければ共通の絵にする */
export const projectEyecatch = (id: string): Eyecatch =>
  PROJECTS.get(id) ?? dots("/images/projects.png");

/** 業務経歴のアイコン。絵と同じで、前の ID のままでも出る */
export const workIcon = (id: string): EyecatchIcon => ({
  src: workEyecatch(id).src,
  ...(ICONS.get(nowId(id)) ?? CENTER),
  picture: DOTS,
});

/** 個人開発のアイコン。画面の画像を入れた絵は、小さくすると分からないので、別に描いた絵にする */
export function projectIcon(id: string): EyecatchIcon {
  const { src, pixelated } = projectEyecatch(id);
  return {
    src: pixelated ? src : `/images/icons/${id}.png`,
    ...(ICONS.get(id) ?? CENTER),
    picture: DOTS,
  };
}
