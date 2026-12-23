// 仕様: SCR-project
import { expect, test } from "vitest";

import { formatProjectPeriod, type Project } from "./project";

const project = (
  status: Project["status"],
  end?: Project["period"]["end"],
): Project => ({
  id: "app",
  name: "アプリ",
  status,
  period: { start: "2026-01", end },
  summary: "要約",
  stack: ["Go"],
  purpose: "学習",
  links: { repo: undefined, site: undefined },
  why: undefined,
});

test("終わりの月がないとき、続いているものだけに「現在」と出す", () => {
  expect(formatProjectPeriod(project("active"))).toBe("2026-01 → 現在");
  expect(formatProjectPeriod(project("paused"))).toBe("2026-01");
  expect(formatProjectPeriod(project("archived"))).toBe("2026-01");
});

test("終わりの月があれば、状態によらず出す", () => {
  expect(formatProjectPeriod(project("archived", "2026-05"))).toBe(
    "2026-01 → 2026-05",
  );
});
