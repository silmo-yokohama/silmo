// 仕様: docs/development/workflow.md#版とリリースノート
// 最後に出した版のタグから今のコミットまでを読み、次の版とリリースノートを決める。タグとリリースは作らない。
// 前の公開が失敗していても、その分のコミットは次の版に入る
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

import { changelogProblem } from "./release/changelog.mjs";
import {
  isValidTitle,
  latestVersion,
  nextVersion,
  releaseNote,
} from "./release/version.mjs";

// なければ番号を見ないので、更新履歴を持たないリポジトリでも同じスクリプトを使える
const CHANGELOG = "src/data/changelog.json";

const USAGE = `使い方:
  node scripts/release.mjs next "{PR の題}"   その PR を入れると出る版
  node scripts/release.mjs check "{PR の題}"  題の形と、更新履歴の番号を確かめる
  node scripts/release.mjs note {ファイル}    main のまだ出していない分の版を出し、本文をファイルに書く。なければ何も出さない
  node scripts/release.mjs verify             main のまだ出していない分で、更新履歴の番号を確かめる`;

/** @param {string[]} args */
const git = (...args) => execFileSync("git", args, { encoding: "utf8" });

const latest = latestVersion(git("tag", "--list").split("\n"));
const tag = latest && `v${latest}`;

/** 最後に出した版のファイル。その版になければ undefined @param {string} path */
const readReleased = (path) =>
  tag && git("ls-tree", "--name-only", tag, "--", path)
    ? JSON.parse(git("show", `${tag}:${path}`))
    : undefined;

/** 今のファイル。なければ undefined @param {string} path */
const readCurrent = (path) =>
  existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : undefined;

/** main に入って、まだ出していないコミット。古い順。もっと新しい版がもう出ていれば空 */
function unreleasedCommits() {
  const range = tag ? `${tag}..HEAD` : "HEAD";
  return git("log", "--first-parent", "--reverse", "--format=%s%n%b%x00", range)
    .split("\0")
    .map((text) => text.trim())
    .filter(Boolean)
    .map((text) => {
      const [title = "", ...body] = text.split("\n");
      return { title, body: body.join("\n") };
    });
}

/** 直すことがあれば知らせて、失敗で終わる @param {(string | undefined)[]} problems */
function report(problems) {
  for (const problem of problems.filter(Boolean)) {
    console.error(`::error::${problem}`);
    process.exitCode = 1;
  }
}

/** @param {string} version */
const checkChangelog = (version) =>
  changelogProblem(
    readReleased(CHANGELOG) ?? [],
    readCurrent(CHANGELOG) ?? [],
    version,
  );

const [command, value] = process.argv.slice(2);

if (command === "next" && value) {
  console.log(nextVersion(latest, [value]));
} else if (command === "check" && value) {
  report([
    isValidTitle(value)
      ? undefined
      : "PR の題が「種類: 変えたこと」の形でない。種類は feat、fix、docs、chore。大規模な修正は「feat!:」のように ! を付ける",
    checkChangelog(nextVersion(latest, [value])),
  ]);
} else if (command === "note" && value) {
  const commits = unreleasedCommits();
  if (commits.length > 0) {
    writeFileSync(
      value,
      releaseNote(
        commits,
        readReleased("package.json") ?? {},
        readCurrent("package.json") ?? {},
      ),
    );
    console.log(
      nextVersion(
        latest,
        commits.map(({ title }) => title),
      ),
    );
  }
} else if (command === "verify") {
  const titles = unreleasedCommits().map(({ title }) => title);
  if (titles.length > 0) report([checkChangelog(nextVersion(latest, titles))]);
} else {
  console.error(USAGE);
  process.exitCode = 1;
}
