// 仕様: SCR-play
import { expect, test } from "vitest";

import { baseName } from "../files";
import { commands, run, words } from "./fixture";
import { scriptCommand, SCRIPTS } from "./scripts";

const files = SCRIPTS.map(({ file }) => file);

test("スクリプトは、soreppoi.py と neko.py だけ", () => {
  expect([...files].sort()).toEqual(["_script/neko.py", "_script/soreppoi.py"]);
});

test.each(files)("%s は、打つとターミナルで流れる", (file) => {
  for (const input of [scriptCommand(file), `python3 ${file}`, `./${file}`]) {
    const { play, open } = run(input);
    expect(play?.name).toBe(baseName(file));
    expect(play?.steps.length).toBeGreaterThan(5);
    expect(open).toBeUndefined();
  }
});

test("ls に出て、押すと動く。cat では中身を出す", () => {
  expect(commands(run("ls").lines)).toContain("ls _script");
  expect(commands(run("ls _script").lines)).toEqual(
    files.map(scriptCommand).sort(),
  );
  expect(run("cat _script/neko.py").cat).toBe("_script/neko.py");
});

test("neko.py は、猫がプロンプトに打った文字を、そのままコミットする", () => {
  const steps = run("python _script/neko.py").play?.steps ?? [];
  const lines = steps.flatMap((step) => ("line" in step ? [step.line] : []));
  const typed = lines.flatMap((line) =>
    line.kind === "input" ? [line.text] : [],
  );
  const [, message] = /^git commit -m "(.+)"$/.exec(typed.at(-1) ?? "") ?? [];
  expect(message).toBeTruthy();
  expect(words(lines)).toContain(`] ${message}`);
  // 打ち終わる前の、途中の文字も見せる
  expect(steps.some((step) => "typing" in step)).toBe(true);
});
