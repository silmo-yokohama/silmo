// 仕様: SCR-play
import { expect, test } from "vitest";

import { baseName } from "../files";
import { commands, run, words } from "./fixture";
import { scriptCommand, SCRIPTS } from "./scripts";

const files = SCRIPTS.map(({ file }) => file);

test("スクリプトは、soreppoi.ts と neko.ts だけ", () => {
  expect([...files].sort()).toEqual(["_script/neko.ts", "_script/soreppoi.ts"]);
});

test.each(files)("%s は、打つとターミナルで流れる", (file) => {
  for (const input of [`node ${file}`, `node ./${file}`, `./${file}`]) {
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
  expect(run("cat _script/neko.ts").cat).toBe("_script/neko.ts");
});

test("neko.ts は、猫がプロンプトに打った文字を、そのままコミットする", () => {
  const steps = run("node _script/neko.ts").play?.steps ?? [];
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
