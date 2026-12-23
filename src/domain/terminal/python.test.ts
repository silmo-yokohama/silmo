// 仕様: SCR-play
import { expect, test } from "vitest";

import { commands, run } from "./fixture";

test("フォルダを抜かして打つと「もしかして」で出す", () => {
  for (const input of ["python soreppoi.py", "./soreppoi.py", "soreppoi.py"]) {
    const { lines, play } = run(input);
    expect(play).toBeUndefined();
    expect(commands(lines)).toEqual(["python _script/soreppoi.py"]);
  }
  expect(commands(run("python nothing.py").lines)).toEqual(["ls _script"]);
});
