// 仕様: docs/operations/runbook.md#アイキャッチの絵を描く
// 設計: DAT-eyecatch
// 名前を渡した絵だけを描き、public/images/ に PNG で置く
import { writeFileSync } from "node:fs";

import { toPng } from "./eyecatch/canvas.mjs";
import { PICTURES } from "./eyecatch/pictures.mjs";

const names = process.argv.slice(2);
if (
  names.length === 0 ||
  names.some((name) => !Object.hasOwn(PICTURES, name))
) {
  console.error(
    `使い方: node scripts/draw-eyecatch.mjs {絵の名前}…\n描ける絵: ${Object.keys(PICTURES).join("、")}`,
  );
  process.exit(1);
}
for (const name of names) {
  const picture = PICTURES[name];
  if (picture)
    writeFileSync(
      new URL(`../public/images/${name}.png`, import.meta.url),
      toPng(picture()),
    );
}
