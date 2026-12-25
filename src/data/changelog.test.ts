// 設計: DAT-changelog, ARC-sources
import { readFileSync } from "node:fs";

import { expect, test } from "vitest";

import { CHANGE_KINDS } from "@/domain/changelog";

import { CHANGELOG } from "./changelog";

test("いちばん新しい版は、package.json の版と同じ", () => {
  const { version } = JSON.parse(
    readFileSync(new URL("../../package.json", import.meta.url), "utf8"),
  ) as { version: string };
  expect(CHANGELOG[0]?.version).toBe(version);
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
