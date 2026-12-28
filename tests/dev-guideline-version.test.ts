// 仕様: docs/development/workflow.md#部品の更新
import { readFileSync } from "node:fs";

import { expect, test } from "vitest";

import { devDependencies } from "../package.json";

/** ワークフローが呼んでいる、dev-guideline の部品のコミット */
const calledIn = (workflow: string) =>
  [
    ...readFileSync(
      new URL(`../.github/workflows/${workflow}`, import.meta.url),
      "utf8",
    ).matchAll(/uses: silmo-yokohama\/dev-guideline\/\S+@(\S+)/g),
  ].map(([, sha]) => sha);

test("dev-guideline の版は、npm の部品と、ワークフローの部品とで同じにする", () => {
  const sha = devDependencies["dev-guideline"].split("#")[1];
  expect(sha).toMatch(/^[0-9a-f]{40}$/);
  expect(calledIn("release.yml")).toEqual([sha]);
  expect(calledIn("version.yml")).toEqual([sha]);
  expect(calledIn("branches.yml")).toEqual([sha]);
});
