// 仕様: SCR-play
import { expect, test } from "vitest";

import { DATA, run } from "./fixture";
import type { Shell } from "./lines";
import { isRunning, wayIn } from "./way-in";

test.each<Shell>([
  { place: "container", up: true },
  { place: "claude", up: true },
  { place: "host", up: true },
  { place: "host", up: false },
])("$place（動いているか: $up）から順に打つと、中のシェルに戻る", (shell) => {
  const last = wayIn(shell).reduce(
    (from, command) => ({ ...from, ...run(command, { shell: from }).shell }),
    shell,
  );
  expect(last).toEqual({ place: "container", up: true });
});

test.each([
  "node _script/soreppoi.ts",
  "node ./_script/soreppoi.ts",
  "./_script/soreppoi.ts",
])("%s で走っているものを押しても、もう走っているとみなす", (typed) => {
  const playing = run(typed, { data: DATA }).play?.name;
  expect(isRunning("node _script/soreppoi.ts", playing)).toBe(true);
  expect(isRunning("node _script/neko.ts", playing)).toBe(false);
  expect(isRunning("git checkout main", playing)).toBe(false);
});

test("何も流れていなければ、走っていない", () => {
  expect(isRunning("node _script/neko.ts", undefined)).toBe(false);
});
