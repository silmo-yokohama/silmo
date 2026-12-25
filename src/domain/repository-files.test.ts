// 仕様: SCR-play
import { expect, test } from "vitest";

import {
  composeSource,
  FIXED_CONFIGS,
  packageSource,
} from "./repository-files";
import { text, upLines, WORKING_FOLDER } from "./terminal/lines";

test("package.json は、持ち主の拠点と肩書きを説明にし、版に経験年数を使う", () => {
  const owner = { location: "横浜", title: "エンジニア" };
  expect(JSON.parse(packageSource(owner, 16))).toMatchObject({
    version: "16.0.0",
    description: "横浜のエンジニア",
    license: "SEE LICENSE IN CONTACT.md",
    scripts: { contact: "open https://silmo.jp/contact" },
  });
});

test("package.json の好きなものは、料理のほかは `@分類/名前` で、版は本物の書き方にする", () => {
  const source = packageSource({ location: "横浜", title: "エンジニア" }, 16);
  const { cooking, ...others }: Record<string, string> =
    JSON.parse(source).dependencies;
  expect(cooking).toBe("beta");
  expect(others["@baseball/dena-baystars"]).toBe(">=1998.0.0");
  for (const [name, version] of Object.entries(others)) {
    expect(name).toMatch(/^@[a-z-]+\/[a-z0-9-]+$/);
    expect(version).toMatch(/^(latest|(>=)?\d+\.\d+\.\d+)$/);
  }
});

test("docker-compose.yaml の名前は、起動演出に出る名前と合う", () => {
  const source = composeSource("1.0.0");
  const [project] = /(?<=^name: ).+/m.exec(source) ?? [];
  const [volume] = /(?<=^volumes:\n  )\w+/m.exec(source) ?? [];
  expect(source).toContain(`- ${volume}:${WORKING_FOLDER}`);
  const [container] = /(?<=container_name: ).+/.exec(source) ?? [];
  expect(upLines()).toEqual([
    text("[+] Running 3/3", "muted"),
    text(` ✔ Network ${project}_default   Created`, "ok"),
    text(` ✔ Volume  ${project}_${volume}    Created`, "ok"),
    text(` ✔ Container ${container}         Started`, "ok"),
  ]);
});

test("Dockerfile のユーザーとフォルダは、ターミナルに出る場所と合う", () => {
  const source = FIXED_CONFIGS.Dockerfile;
  const [user] = /(?<=^USER ).+/m.exec(source) ?? [];
  expect(source).toContain(`adduser -D ${user}\n`);
  expect(source).toContain(`WORKDIR ${WORKING_FOLDER}\n`);
  expect(WORKING_FOLDER).toMatch(new RegExp(`^/home/${user}/`));
});
