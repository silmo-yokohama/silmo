// 仕様: OVW-quality
import { expect, test } from "vitest";

import { SAMPLES } from "./samples";

/** 本物の要約は、どれもこれより長い。見本だけ短いと、一覧の速さの計測が本物とずれる */
const SUMMARY_LENGTH = 30;

test("業務経歴と個人開発の要約は、本物と同じくらい長い", () => {
  const summaries = [...SAMPLES.careers, ...SAMPLES.sandboxes].map(
    ({ summary }) => summary,
  );
  expect(summaries.length).toBeGreaterThan(0);
  expect(
    summaries.filter((summary) => String(summary).length <= SUMMARY_LENGTH),
  ).toEqual([]);
});
