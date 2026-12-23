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
  "python _script/soreppoi.py",
  "python3 _script/soreppoi.py",
  "./_script/soreppoi.py",
])("%s で走っているものを押しても、もう走っているとみなす", (typed) => {
  const playing = run(typed, { data: DATA }).play?.name;
  expect(isRunning("python _script/soreppoi.py", playing)).toBe(true);
  expect(isRunning("python _script/neko.py", playing)).toBe(false);
  expect(isRunning("git checkout main", playing)).toBe(false);
});

test("何も流れていなければ、走っていない", () => {
  expect(isRunning("python _script/neko.py", undefined)).toBe(false);
});
