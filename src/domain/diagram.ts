// 仕様: SCR-project
// 設計: DAT-diagram

/** 構成図の絵1枚。大きさは PNG の点の数 */
export type Diagram = { src: string; width: number; height: number };

/** 構成図のある個人開発。`constructor` のような名前を取り違えないように、Map にする */
const DIAGRAMS: ReadonlyMap<string, Diagram> = new Map(
  Object.entries({
    "catch-up": { width: 1698, height: 966 },
    "recipe-book": { width: 1568, height: 1618 },
    "dev-automation": { width: 2056, height: 2352 },
    silmo: { width: 2028, height: 2174 },
  }).map(([id, size]) => [id, { src: `/images/diagrams/${id}.png`, ...size }]),
);

/** 構成図のある ID。置いてある PNG と同じかを、テストで比べる */
export const DIAGRAM_IDS = [...DIAGRAMS.keys()];

/** 個人開発の構成図。なければ `undefined` */
export const projectDiagram = (id: string): Diagram | undefined =>
  DIAGRAMS.get(id);
