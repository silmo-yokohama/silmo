// 仕様: SCR-learning, SCR-notfound
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { emptyLearning } from "@/data/fixture";

import { MissingFile } from "../MissingFile";
import LearningPage, { generateMetadata } from "./page";

beforeEach(() => {
  vi.stubEnv("USE_SAMPLE_CONTENT", "1");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

test("1件でもあれば、学習の記録のページを出す", async () => {
  expect((await LearningPage()).type).not.toBe(MissingFile);
  expect(await generateMetadata()).toMatchObject({
    title: "学習の記録",
    alternates: { canonical: "/learning" },
  });
});

test("1件もなければ、ない住所と同じ画面と題にする", async () => {
  emptyLearning();
  expect((await LearningPage()).type).toBe(MissingFile);
  expect(await generateMetadata()).toEqual({
    title: "ファイルが見つかりません",
  });
});
