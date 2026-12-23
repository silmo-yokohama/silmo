// 仕様: SCR-play
import { expect, test } from "vitest";

import { composeSource, packageSource } from "./repository-files";
import { text, upLines, WORKING_FOLDER } from "./terminal/lines";

test("package.json は、スキルを dependencies に並べ、版に経験年数を使う", () => {
  const skills = [
    { name: "Next.js", level: 5 },
    { name: "Git / GitHub", level: 5 },
    { name: "Docker", level: 3 },
    { name: "Go", level: 2 },
  ];
  expect(JSON.parse(packageSource(skills, 16))).toMatchObject({
    name: "silmo",
    version: "16.0.0",
    dependencies: {
      "next.js": "^5.0.0",
      "git-github": "^5.0.0",
      docker: "^3.0.0",
      go: "2.0.0-beta",
    },
  });
});

test("名前の似たスキルが、同じ名前にまとまったり、別の部品の名前に化けたりしない", () => {
  const names = ["C", "C++", "C#", "AI", "AIコードレビュー", "Vue", "Vue.js"];
  const source = packageSource(
    names.map((name) => ({ name, level: 3 })),
    16,
  );
  expect(Object.keys(JSON.parse(source).dependencies)).toEqual([
    "c",
    "c++",
    "c#",
    "ai",
    "aiコードレビュー",
    "vue",
    "vue.js",
  ]);
});

test("compose.yaml の名前は、起動演出に出る名前と合う", () => {
  const source = composeSource("1.0.0");
  const [project] = /(?<=^name: ).+/m.exec(source) ?? [];
  const [volume] = /(?<=^volumes:\n(?: +#.*\n)*  )\w+/m.exec(source) ?? [];
  expect(source).toContain(`- ${volume}:${WORKING_FOLDER}`);
  const [container] = /(?<=container_name: ).+/.exec(source) ?? [];
  expect(upLines()).toEqual([
    text("[+] Running 3/3", "muted"),
    text(` ✔ Network ${project}_default   Created`, "ok"),
    text(` ✔ Volume  ${project}_${volume}    Created`, "ok"),
    text(` ✔ Container ${container}         Started`, "ok"),
  ]);
});
