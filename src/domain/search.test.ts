// 仕様: SCR-extensions, SCR-settings
import { expect, test } from "vitest";

import { matchesQuery } from "./search";

const texts = ["予約サービスのAPI開発", "Next.js"];

test.each(["", " ", "予約", "next", "ＮＥＸＴ", "api 予約", "　予約　next "])(
  "%j は当てはまる。大文字と小文字、全角と半角は分けず、空白で区切った言葉が全部入っていればよい",
  (query) => {
    expect(matchesQuery(query, texts)).toBe(true);
  },
);

test.each(["Go", "予約 Go"])(
  "%j は、入っていない言葉があるので当てはまらない",
  (query) => {
    expect(matchesQuery(query, texts)).toBe(false);
  },
);
