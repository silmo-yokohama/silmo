// 仕様: docs/development/workflow.md#版とリリースノート
// 設計: DAT-changelog
// 更新履歴の JSON から、GitHub のリリースノートの本文を作って出す
import { readFileSync } from "node:fs";

/** @type {typeof import("../src/domain/changelog")} */
const { releaseNote } = await import(
  new URL("../src/domain/changelog.ts", import.meta.url).href
);
/** @type {import("../src/domain/changelog").Release[]} */
const changelog = JSON.parse(
  readFileSync(new URL("../src/data/changelog.json", import.meta.url), "utf8"),
);

const version = process.argv[2];
const release = changelog.find((item) => item.version === version);
if (!release) {
  console.error(
    `使い方: npm run --silent release-note {版の番号}\n更新履歴にある版: ${changelog.map((item) => item.version).join("、")}`,
  );
  process.exit(1);
}
process.stdout.write(releaseNote(release));
