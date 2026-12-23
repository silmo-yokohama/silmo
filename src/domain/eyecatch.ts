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

/** 絵のある業務経歴。絵を足したら、ここにも足す */
const WORK_IDS: ReadonlySet<string> = new Set(Object.values(CAREER_IDS));

/** 絵のある個人開発。絵を足したら、ここにも足す */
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

/** 業務経歴の絵。前の ID のままでも、対応表を通して探す。なければ共通の絵にする */
export function workEyecatch(id: string): Eyecatch {
  const name = new Map(Object.entries(CAREER_IDS)).get(id) ?? id;
  return dots(
    WORK_IDS.has(name) ? `/images/works/${name}.png` : "/images/works.png",
  );
}

/** 個人開発の絵。なければ共通の絵にする */
export const projectEyecatch = (id: string): Eyecatch =>
  PROJECTS.get(id) ?? dots("/images/projects.png");
