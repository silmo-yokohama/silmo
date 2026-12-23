// 仕様: SCR-works, SCR-projects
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

const dots = (src: string): Eyecatch => ({
  src,
  width: 128,
  height: 72,
  pixelated: true,
});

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
]);

/** 絵のある ID。置いてある PNG と同じかを、テストで比べる */
export const EYECATCH_IDS = {
  works: [...WORKS],
  projects: [...PROJECTS.keys()],
};

/** 業務経歴の絵。前の ID のままでも、対応表を通して探す。なければ共通の絵にする */
export function workEyecatch(id: string): Eyecatch {
  const name = NOW_IDS.get(id) ?? id;
  return dots(
    WORKS.has(name) ? `/images/works/${name}.png` : "/images/works.png",
  );
}

/** 個人開発の絵。なければ共通の絵にする */
export const projectEyecatch = (id: string): Eyecatch =>
  PROJECTS.get(id) ?? dots("/images/projects.png");
