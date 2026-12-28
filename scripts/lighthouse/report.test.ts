// 仕様: OVW-quality
// 仕様: docs/development/quality.md#lighthouse-の計測
import { expect, test } from "vitest";

import {
  measurePages,
  parseMeasurement,
  pathsFromSitemap,
  pickMiddle,
  readMeasurement,
  toMarkdown,
} from "./report.mjs";

type Raw = Parameters<typeof readMeasurement>[0];

/** 目標にちょうど届いている結果。種類ごとの点と、時間とずれを変えて使う */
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

test("sitemap に載っている全部のページの住所を、載っている順に読む", () => {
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

test("90点より低いときは、点を下げた項目と一緒に知らせる", () => {
  expect(readMeasurement(raw({ scores: { seo: 0.89 } }))).toEqual({
    scores: [90, 90, 90, 89],
    misses: ["SEO 89点（seoの悪い所）"],
  });
});

test("点を下げた項目が1つもなければ、点だけを知らせる", () => {
  const result = raw({ scores: { seo: 0.89 } });
  const audits = { ...result.audits, "seo-bad": { title: "", score: null } };
  expect(readMeasurement({ ...result, audits })?.misses).toEqual(["SEO 89点"]);
});

test("中身が出るまでが2.5秒を超えるか、画面のずれが0.1を超えたら知らせる", () => {
  expect(readMeasurement(raw({ lcp: 2500.4, cls: 0.1001 }))?.misses).toEqual([
    "いちばん大きい中身が出るまで 2.501秒（目標は2.5秒以内）",
    "画面のずれ 0.1001（目標は0.1以下）",
  ]);
});

test("画面のずれが目標を少しだけ超えたときも、目標と同じ数には見せない", () => {
  expect(readMeasurement(raw({ cls: 0.10004 }))?.misses).toEqual([
    "画面のずれ 0.1001（目標は0.1以下）",
  ]);
  // 1万倍すると、小数の計算の誤差で 1005 を少し超える
  expect(readMeasurement(raw({ cls: 0.1005 }))?.misses).toEqual([
    "画面のずれ 0.1005（目標は0.1以下）",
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

test("出力の文が読めれば、結果と同じに読む", () => {
  expect(parseMeasurement(JSON.stringify(raw()))).toEqual(
    readMeasurement(raw()),
  );
});

test.each([
  ["空", ""],
  ["途中で切れている", JSON.stringify(raw()).slice(0, -10)],
])("出力の文が%sときは、測れなかったことにする", (_, output) => {
  expect(parseMeasurement(output)).toBeUndefined();
});

/** 渡した結果を順に返す、計測の代わり。何回呼ばれたかも数える */
function fakeMeasure(results: ReturnType<typeof readMeasurement>[]) {
  const calls: string[] = [];
  const measure = (path: string) => results[calls.push(path) - 1];
  return { calls, measure };
}

test("目標に届いているページは、1回だけ測る", () => {
  const { calls, measure } = fakeMeasure([measured(99), measured(98)]);
  expect(measurePages(["/", "/works"], measure)).toEqual([
    { path: "/", measurement: measured(99) },
    { path: "/works", measurement: measured(98) },
  ]);
  expect(calls).toEqual(["/", "/works"]);
});

test("目標に届かないページは、あと2回測り、まん中の回を出す", () => {
  const low = measured(80, ["性能 80点"]);
  const { calls, measure } = fakeMeasure([low, measured(99), measured(95)]);
  expect(measurePages(["/"], measure)).toEqual([
    { path: "/", measurement: measured(95) },
  ]);
  expect(calls).toEqual(["/", "/", "/"]);
});

test("測れなかったページも、あと2回測る", () => {
  const { calls, measure } = fakeMeasure([measured(99)]);
  expect(measurePages(["/", "/works"], measure)[1]).toEqual({
    path: "/works",
    measurement: undefined,
  });
  expect(calls).toEqual(["/", "/works", "/works", "/works"]);
});

test("最初のページを3回とも測れなければ、続きを測らずにやめる", () => {
  const { calls, measure } = fakeMeasure([]);
  expect(() => measurePages(["/", "/works"], measure)).toThrow(
    "最初のページを測れなかった",
  );
  expect(calls).toEqual(["/", "/", "/"]);
});

test("測るページが1つもなければ、届いていることにせずにやめる", () => {
  expect(() => measurePages([], () => measured(99))).toThrow(
    "測るページがない",
  );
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
  expect(text).toMatch(/^全部のページが、品質の目標に届いている。\n/);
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
  expect(text).toMatch(/^品質の目標に届いていないか、測れなかった所がある。/);
  expect(text).toContain(
    "- `/`: 性能 80点（重い画像）\n- `/works`: 測れなかった\n",
  );
  expect(text).toContain("| `/` | **80** | 100 | 100 | 100 |");
  expect(text).toContain("| `/works` | 測れず | 測れず | 測れず | 測れず |");
});

test("見本で測ったことを、いつも書く", () => {
  expect(toMarkdown([{ path: "/", measurement: measured(99) }])).toContain(
    "中身は架空の見本なので、公開したサイトの点とは違う",
  );
});
