// 設計: DAT-changelog, ARC-sources
import { expect, test } from "vitest";

import { CHANGE_KINDS } from "@/domain/changelog";

import { CHANGELOG, SITE_VERSION } from "./changelog";

test("サイトの版は、いちばん新しい1件の番号", () => {
  expect(SITE_VERSION).toBe(CHANGELOG[0]?.version);
});

test("新しい順に並び、同じ版が2つない", () => {
  const order = CHANGELOG.map(({ version }) =>
    version.split(".").reduce((total, part) => total * 1000 + Number(part), 0),
  );
  expect(order).toEqual([...new Set(order)].sort((a, b) => b - a));
  const dates = CHANGELOG.map(({ date }) => date);
  expect(dates).toEqual([...dates].sort().reverse());
});

test("どの版も、決まった形で、変わったことが1つ以上ある", () => {
  for (const { version, date, changes } of CHANGELOG) {
    expect(version).toMatch(/^\d+\.\d+\.\d+$/);
    expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(changes.length).toBeGreaterThan(0);
    for (const { kind, summary } of changes) {
      expect(CHANGE_KINDS).toContain(kind);
      expect(summary).toMatch(/^.+$/);
    }
  }
});
