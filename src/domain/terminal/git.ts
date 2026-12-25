// 仕様: SCR-terminal, SCR-play
import { BUGFIX_BRANCHES, filesOnlyOn } from "../branches";
import { careerGraph, workBranch } from "../career-graph";
import { workFile } from "../files";
import { closest } from "./closest";
import type { CommandContext, Result } from "./commands";
import {
  error,
  muted,
  ok,
  row,
  suggestion,
  type TerminalData,
  text,
} from "./lines";

/** 打てるブランチの名前。先頭は、ビルドしたときの実際のブランチ（公開中は main） */
export const branchNames = ({ build }: Pick<TerminalData, "build">) => [
  build.branch,
  ...BUGFIX_BRANCHES.map(({ name }) => name),
];

/** ブランチを切り替えるコマンド。後ろにブランチの名前を打つ */
export const CHECKOUT = "git checkout";

/** ブランチを切り替えるときに打つコマンド */
export const checkoutCommand = (branch: string) => `${CHECKOUT} ${branch}`;

/** コミットログに見立てた業務経歴 */
export const careerLog = ({ works }: Pick<TerminalData, "works">) =>
  careerGraph(works);

function log(data: TerminalData): Result {
  return {
    lines: [
      muted(
        "案件ごとにブランチを切り、終わったらmainにマージしています。押すと開きます",
      ),
      { kind: "graph", rows: careerLog(data) },
    ],
  };
}

function listBranches(data: TerminalData): Result {
  return {
    lines: branchNames(data).map((name) =>
      row(name === data.branch ? "*" : "", name, checkoutCommand(name), {
        narrow: true,
      }),
    ),
  };
}

function checkout(data: TerminalData, args: readonly string[]): Result {
  const typed = args.find((arg) => !arg.startsWith("-"));
  if (!typed) return listBranches(data);
  const work = data.works.find(({ id }) => typed === workBranch(id));
  if (work) {
    return {
      lines: [muted("このブランチの中身は経歴です。ファイルを開きます。")],
      open: workFile(work.id),
    };
  }
  // 本番の外では実際のブランチが main ではないが、main と打っても戻れるようにする
  const name = typed === "main" ? data.build.branch : typed;
  if (!branchNames(data).includes(name)) {
    return {
      lines: [
        error(`error: pathspec '${typed}' did not match any career.`),
        muted("別の人生には切り替えられません。"),
        row("branch", "切り替えられるブランチを見る", "git branch"),
      ],
    };
  }
  if (name === data.branch) return { lines: [text(`Already on '${name}'`)] };
  const files = filesOnlyOn(name);
  return {
    lines: [
      text(`Switched to branch '${name}'`),
      ...(files.length > 0
        ? files.map(({ file }) => row("new file", file, `code ${file}`))
        : [muted("何もなかったことになりました。")]),
    ],
    branch: name,
  };
}

const FREELANCE = text("On branch freelance");
const CLEAN = ok("nothing to commit, working tree clean");

function status({ branch, freelanceYears }: TerminalData): Result {
  const broken = filesOnlyOn(branch);
  if (broken.length > 0) {
    return {
      lines: [
        text(`On branch ${branch}`),
        text("Changes not staged for commit:"),
        ...broken.map(({ file }) => error(`        modified:   ${file}`)),
        muted("手元では動いていました。"),
      ],
    };
  }
  return {
    lines: [
      FREELANCE,
      text(
        `Your branch is ahead of 'origin/kaisha' by ${freelanceYears} years.`,
      ),
      muted('  (use "git push" to publish your career)'),
      CLEAN,
    ],
  };
}

function commit(data: TerminalData): Result {
  if (filesOnlyOn(data.branch).length > 0) return status(data);
  return {
    lines: [FREELANCE, CLEAN, muted("今日の分は、もうコミット済みです。")],
  };
}

function blame({ careerStart }: TerminalData): Result {
  return {
    lines: [
      text(`^a1c9e2f (SilMo ${careerStart}-01) すべての行`),
      muted("書いたのは全部SilMoです。責任も取ります。"),
    ],
  };
}

function push(_data: TerminalData, args: readonly string[]): Result {
  if (args.some((arg) => arg === "-f" || arg.startsWith("--force"))) {
    return {
      lines: [
        error("! [rejected] main -> main (force pushは禁止されています)"),
        muted("力ずくはやめて、話し合いで解決しましょう。"),
      ],
    };
  }
  return { lines: [text("Everything up-to-date"), muted("経歴は最新です。")] };
}

/**
 * `git` の後ろに打てる言葉と、その返事。
 * - main: 経歴を見せるもの。打ち間違いは、この中から探す
 * - reply: 返事だけのもの
 * - unlisted: 返事はするが、使えるものとしては並べないもの
 */
const SUBCOMMANDS: ReadonlyMap<
  string,
  {
    kind: "main" | "reply" | "unlisted";
    run: (data: TerminalData, args: readonly string[]) => Result;
  }
> = new Map([
  ["log", { kind: "main", run: log }],
  ["branch", { kind: "main", run: listBranches }],
  ["checkout", { kind: "main", run: checkout }],
  ["status", { kind: "reply", run: status }],
  ["blame", { kind: "reply", run: blame }],
  ["push", { kind: "reply", run: push }],
  ["commit", { kind: "reply", run: commit }],
  ["switch", { kind: "unlisted", run: checkout }],
  [
    "pull",
    {
      kind: "unlisted",
      run: () => ({ lines: [text("Already up to date.")] }),
    },
  ],
]);
const namesOf = (...kinds: string[]) =>
  [...SUBCOMMANDS].flatMap(([name, { kind }]) =>
    kinds.includes(kind) ? [name] : [],
  );

/** `git`。経歴のログとブランチ遊びのほかは、返事だけをする */
export function git(
  { data }: CommandContext,
  [sub = "", ...rest]: readonly string[],
): Result {
  const known = SUBCOMMANDS.get(sub);
  if (known) return known.run(data, rest);
  const guess = closest(sub, namesOf("main"));
  return {
    lines: [
      error(`git: '${sub}' is not a git command. See 'git --help'.`),
      ...(guess ? [suggestion(["git", guess, ...rest])] : []),
      muted(`使えるのは ${namesOf("main", "reply").join(" / ")} あたりです。`),
    ],
  };
}
