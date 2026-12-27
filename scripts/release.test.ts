// 仕様: docs/development/workflow.md#版とリリースノート
// 作業用の git のリポジトリを作り、main に入ってから版が出るまでの流れを確かめる
import { execFileSync, spawnSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterEach, beforeEach, expect, test } from "vitest";

const SCRIPT = fileURLToPath(new URL("release.mjs", import.meta.url));

let repo: string;

const git = (...args: string[]) =>
  execFileSync("git", args, { cwd: repo, encoding: "utf8" });

/** PR が main に入ったのと同じ形のコミットを作る。変えるファイルを渡せる */
function merge(title: string, files: Record<string, unknown> = {}, body = "") {
  for (const [path, content] of Object.entries(files))
    writeFileSync(join(repo, path), JSON.stringify(content));
  git("add", ".");
  git("commit", "--quiet", "--allow-empty", "-m", title, "-m", body);
}

function run(...args: string[]) {
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    [SCRIPT, ...args],
    { cwd: repo, encoding: "utf8" },
  );
  return { status, output: stdout.trim(), error: stderr };
}

/** 今のコミットを、GitHub の main にする */
const pushMain = () => git("update-ref", "refs/remotes/origin/main", "HEAD");

/** main に入ったあとに動く分。出した版と、本文を返す */
function release() {
  const file = join(repo, ".git", "note.md");
  rmSync(file, { force: true });
  const { status, output, error } = run("note", file);
  expect({ status, error }).toEqual({ status: 0, error: "" });
  if (!output) return undefined;
  const note = readFileSync(file, "utf8");
  const verified = run("verify");
  git("tag", `v${output}`);
  return { version: output, note, verified };
}

const CHANGELOG = "src/data/changelog.json";
const entry = (version: string) => ({ version });

beforeEach(() => {
  repo = mkdtempSync(join(tmpdir(), "release-"));
  git("init", "--quiet", "--initial-branch=main");
  git("config", "user.name", "test");
  git("config", "user.email", "test@example.com");
  git("config", "core.hooksPath", "/dev/null");
  mkdirSync(join(repo, "src/data"), { recursive: true });
  merge("fix: 前の版 (#1)", {
    "package.json": { dependencies: { next: "1.0.0" } },
    [CHANGELOG]: [entry("2.0.1")],
  });
  git("tag", "v2.0.1");
  pushMain();
});

afterEach(() => rmSync(repo, { recursive: true, force: true }));

test("更新履歴を変えない PR と部品の更新の PR も、入るたびに次の版になる", () => {
  merge("docs: 手順を直す (#2)");
  expect(release()).toMatchObject({
    version: "2.0.2",
    note: "## 変わったこと\n\n- docs: 手順を直す (#2)\n",
    verified: { status: 0 },
  });
  merge("chore(deps): bump next from 1.0.0 to 1.0.1 (#3)", {
    "package.json": { dependencies: { next: "1.0.1" } },
  });
  const dependabot = release();
  expect(dependabot?.version).toBe("2.0.3");
  expect(dependabot?.note).toContain("- `next` 1.0.0 → 1.0.1");
  merge("feat: 画面を足す (#4)", {
    [CHANGELOG]: [entry("2.1.0"), entry("2.0.1")],
  });
  expect(release()).toMatchObject({
    version: "2.1.0",
    verified: { status: 0 },
  });
});

test("まだ出していない変更は、次の版にまとめて載せる。もう出した分は、やり直しても出さない", () => {
  merge("chore: 監視を替える (#2)");
  merge("chore: デプロイを絞る (#3)", {}, "- chore: デプロイを絞る");
  expect(release()).toMatchObject({
    version: "2.0.2",
    note: "## 変わったこと\n\n- chore: 監視を替える (#2)\n- chore: デプロイを絞る (#3)\n",
  });
  expect(release()).toBeUndefined();
  expect(run("verify").status).toBe(0);
});

test("古いコミットの実行があとから動いても、版を出さない", () => {
  merge("fix: 直す (#2)");
  merge("fix: もう1つ直す (#3)");
  release();
  git("checkout", "--quiet", "HEAD~1");
  expect(release()).toBeUndefined();
});

test("ほかの PR が先に入って番号がずれても、版は出す。更新履歴の番号のずれは失敗で知らせる", () => {
  merge("chore: 先に入った PR (#2)");
  release();
  merge("fix: 表示を直す (#3)", {
    [CHANGELOG]: [entry("2.0.2"), entry("2.0.1")],
  });
  const late = release();
  expect(late?.version).toBe("2.0.3");
  expect(late?.verified.status).toBe(1);
  expect(late?.verified.error).toContain("2.0.3 に直す");
});

test("PR では、題の形と更新履歴の番号を確かめる", () => {
  expect(run("next", "feat: 足す").output).toBe("2.1.0");
  expect(run("check", "fix: 直す").status).toBe(0);
  const badTitle = run("check", "直す");
  expect(badTitle.status).toBe(1);
  expect(badTitle.error).toContain("種類: 変えたこと");
  merge("Merge", { [CHANGELOG]: [entry("2.0.2"), entry("2.0.1")] });
  expect(run("check", "fix: 直す").status).toBe(0);
  const badNumber = run("check", "feat: 足す");
  expect(badNumber.status).toBe(1);
  expect(badNumber.error).toContain("2.1.0 に直す");
});

test("main に公開できていない分があれば、PR の版にも数える", () => {
  merge("feat: 画面を足す (#2)", {
    [CHANGELOG]: [entry("2.1.0"), entry("2.0.1")],
  });
  pushMain();
  merge("Merge abc into def");
  expect(run("next", "fix: 公開を直す").output).toBe("2.1.0");
  expect(run("check", "fix: 公開を直す")).toMatchObject({
    status: 0,
    error: "",
  });
});

test("更新履歴も package.json も前の版になければ、ないものとして進む", () => {
  git("rm", "--quiet", "-r", "src", "package.json");
  merge("chore: 外す (#2)");
  release();
  merge("chore: 部品を足す (#3)", {
    "package.json": { dependencies: { next: "1.0.0" } },
  });
  expect(release()?.note).toContain("- `next` 1.0.0 を追加");
});

test("使い方の違う呼び出しは、使い方を出して失敗する", () => {
  const { status, error } = run("next");
  expect(status).toBe(1);
  expect(error).toContain("使い方");
});
