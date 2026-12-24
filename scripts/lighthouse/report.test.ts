// 仕様: OVW-quality
import { expect, test } from "vitest";

import {
  pathsFromSitemap,
  pickMiddle,
  readMeasurement,
  toMarkdown,
} from "./report.mjs";

type Raw = Parameters<typeof readMeasurement>[0];

/** 目標にちょうど届いている結果。分け方ごとの点と、時間とずれを変えて使う */
function raw({
  scores = {},
  lcp = 2500,
  cls = 0.1,
}: {
  scores?: Record<string, number | null>;
  lcp?: number;
  cls?: number;
} = {}): Raw {
  const ids = ["performance", "accessibility", "best-practices", "seo"];
  return {
    categories: Object.fromEntries(
      ids.map((id) => [
        id,
        {
          score: id in scores ? (scores[id] ?? null) : 0.9,
          auditRefs: [
            { id: `${id}-bad`, weight: 1 },
            { id: `${id}-good`, weight: 1 },
            { id: `${id}-unweighted`, weight: 0 },
          ],
        },
      ]),
    ),
    audits: {
      ...Object.fromEntries(
        ids.flatMap((id) => [
          [`${id}-bad`, { title: `${id}の悪い所`, score: 0 }],
          [`${id}-good`, { title: `${id}の良い所`, score: 1 }],
          [`${id}-unweighted`, { title: `${id}の参考`, score: 0 }],
        ]),
      ),
      "largest-contentful-paint": { title: "", score: 1, numericValue: lcp },
      "cumulative-layout-shift": { title: "", score: 1, numericValue: cls },
    },
  };
}

const measured = (performance: number, misses: string[] = []) => ({
  scores: [performance, 100, 100, 100],
  misses,
});

test("sitemap に載っている全部のページの道筋を、載っている順に読む", () => {
  expect(
    pathsFromSitemap(
      "<urlset><url><loc>https://silmo.jp/</loc></url>\n<url><loc>https://silmo.jp/works/shop</loc></url></urlset>",
    ),
  ).toEqual(["/", "/works/shop"]);
});

test("90点、2.5秒、0.1 ちょうどは、目標に届いている", () => {
  expect(readMeasurement(raw())).toEqual({
    scores: [90, 90, 90, 90],
    misses: [],
  });
});

test("90点より低い分け方は、点を下げた項目と一緒に知らせる", () => {
  expect(readMeasurement(raw({ scores: { seo: 0.89 } }))).toEqual({
    scores: [90, 90, 90, 89],
    misses: ["SEO 89点（seoの悪い所）"],
  });
});

test("中身が出るまでが2.5秒を超えるか、画面のずれが0.1を超えたら知らせる", () => {
  expect(readMeasurement(raw({ lcp: 2700, cls: 0.25 }))?.misses).toEqual([
    "いちばん大きい中身が出るまで 2.7秒（目標は2.5秒以内）",
    "画面のずれ 0.25（目標は0.1以下）",
  ]);
});

test("ページを開けなかったときと、点が付かなかったときは、測れなかったことにする", () => {
  expect(
    readMeasurement({ ...raw(), runtimeError: { message: "開けない" } }),
  ).toBeUndefined();
  expect(
    readMeasurement(raw({ scores: { performance: null } })),
  ).toBeUndefined();
});

test("測り直したら、性能の点がまん中の回を使う", () => {
  expect(pickMiddle([measured(70), measured(98), measured(95)])).toEqual(
    measured(95),
  );
});

test("測れなかった回は除き、2回なら低いほうを使う", () => {
  expect(pickMiddle([undefined, measured(98), measured(80)])).toEqual(
    measured(80),
  );
  expect(pickMiddle([undefined, undefined])).toBeUndefined();
});

test("全部届いているときは、表の前にそう書く", () => {
  const text = toMarkdown([{ path: "/", measurement: measured(99) }]);
  expect(text).toMatch(/^全部のページが、速さの目標に届いている。\n/);
  expect(text).toContain(
    "| ページ | 性能 | アクセシビリティ | ベストプラクティス | SEO |",
  );
  expect(text).toContain("| `/` | 99 | 100 | 100 | 100 |");
});

test("届いていない所と測れなかったページは、表の前に並べる", () => {
  const text = toMarkdown([
    { path: "/", measurement: measured(80, ["性能 80点（重い画像）"]) },
    { path: "/works", measurement: undefined },
  ]);
  expect(text).toMatch(/^速さの目標に届いていないか、測れなかった所がある。/);
  expect(text).toContain(
    "- `/`: 性能 80点（重い画像）\n- `/works`: 測れなかった\n",
  );
  expect(text).toContain("| `/` | **80** | 100 | 100 | 100 |");
  expect(text).toContain("| `/works` | 測れず | 測れず | 測れず | 測れず |");
});

test("見本で測ったことを、いつも書く", () => {
  expect(toMarkdown([])).toContain(
    "中身は架空の見本なので、公開したサイトの点とは違う",
  );
});
