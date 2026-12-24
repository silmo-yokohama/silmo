// 仕様: SCR-play
import { REPLY_WITHIN } from "../contact";
import { toYears } from "../experience";
import { FILES } from "../files";
import { SITE_HOST } from "../site";
import { claude } from "./claude";
import type { Result, Run } from "./commands";
import { git } from "./git";
import {
  EDITOR_EXITS,
  error,
  kinako,
  muted,
  ok,
  type OutputLine,
  row,
  type TerminalData,
  text,
  WORKING_FOLDER,
} from "./lines";
import { node, otherRuntime } from "./node";
import { scriptCommand, SCRIPTS } from "./scripts";

/** `???` のボタンが打つコマンド */
export const RANDOM_COMMANDS: readonly string[] = [
  "git status",
  "git blame",
  "git push --force",
  "npm install",
  "npm outdated",
  "ping silmo",
  "vim",
  "docker ps",
  "sl",
  "cat",
  "cat .nda",
  "sudo rm -rf /",
  "cd ..",
  "make coffee",
  "top",
  `curl ${SITE_HOST}`,
  "claude",
  ...SCRIPTS.map(({ file }) => scriptCommand(file)),
];

const reply = (...lines: OutputLine[]): Result => ({ lines });

/** ファイルの名前のない `cat` */
export const catWithoutFile = (): Result =>
  reply(
    text(kinako("", "  きなこ", "   にゃ")),
    muted("ファイルの名前がないので、猫が出てきました。"),
  );

/** ツリーにも `ls` にもなく、`ls -a` でだけ見えるファイル */
export const NDA_FILE = ".nda";

export const catNda = (): Result =>
  reply(
    error(`cat: ${NDA_FILE}: Permission denied`),
    muted("守秘義務があるので、ここから先は見せられません。"),
  );

function npm(
  name: string,
  // yarn だけは、名前だけを打つと install になる
  [sub = name === "yarn" ? "install" : "", script = "dev"]: readonly string[],
  { careerMonths }: TerminalData,
): Result {
  const years = toYears(careerMonths);
  switch (sub) {
    case "install":
    case "i":
    case "ci":
    case "add":
      return reply(
        muted(`fetching silmo@${years}.0.0 ...`),
        text(`added ${years} years of experience in 0.4s`),
        ok("found 0 vulnerabilities（自己申告）"),
      );
    case "audit":
      return reply(
        ok("found 0 vulnerabilities"),
        muted("たまに締め切りに追われますが、仕様です。"),
      );
    case "outdated":
      return reply(
        text("Package   Current    Wanted   Latest"),
        text("jQuery    現役       現役     まだ現役"),
        muted("更新は計画的に。"),
      );
    case "run":
    case "start":
      return reply(
        text(`> silmo@${years}.0.0 ${sub === "start" ? "start" : script}`),
        text("▲ Next.js"),
        ok("✓ Ready. いま見ているこの画面です。"),
      );
    default:
      return reply(error(`${name} error Unknown command: "${sub}"`));
  }
}

const sudo: Run = (_, args) => {
  const command = args.join(" ");
  if (command === "hire silmo") {
    return { lines: [ok("Permission granted.")], open: FILES.contact };
  }
  if (command === "make me a sandwich") {
    return reply(
      text("okay. ……と言いたいところですが、料理は好きなので自分で作ります。"),
    );
  }
  return reply(
    error("silmoはsudoersファイルに入っていません。この件は報告されます。"),
  );
};

const cd: Run = (_, [to]) => {
  if (!to || to === "~") return reply(muted("~（横浜）に戻りました。"));
  if (to === "/" || to.startsWith("..")) {
    return reply(error("cd: これより上の階層には行けません。"));
  }
  return reply(
    muted("歩かなくても大丈夫です。中身は ls で見られます。"),
    row("ls", `${to} を見る`, `ls ${to}`),
  );
};

const editor: Run = () =>
  reply(
    text("-- INSERT --"),
    muted("……と見せかけて、開いていません。"),
    muted("ちなみに終わるときは :q です。迷子になる人が多いので念のため。"),
  );

const quitEditor: Run = () =>
  reply(ok("お疲れさまでした。ちゃんと抜けられましたね。"));

const download: Run = () =>
  reply(
    text("<!doctype html><title>SilMo</title>"),
    muted("……いま見ているこの画面です。"),
  );

const kill: Run = () =>
  reply(
    error("kill: (silmo) - Operation not permitted"),
    muted("止めたいときは exit で。"),
  );

const packageManager = (name: string): [string, Run] => [
  name,
  ({ data }, args) => npm(name, args, data),
];

/** 普段打つコマンドへの返し */
export const JOKES: readonly (readonly [string, Run])[] = [
  ["git", git],
  ["claude", claude],
  ["node", node],
  ...["python", "python3"].map((name) => [name, otherRuntime(name)] as const),
  ...["npm", "pnpm", "yarn"].map(packageManager),
  ...["vim", "vi", "nano", "emacs"].map((name) => [name, editor] as const),
  ...EDITOR_EXITS.map((name) => [name, quitEditor] as const),
  ["curl", download],
  ["wget", download],
  ["kill", kill],
  ["killall", kill],
  ["sudo", sudo],
  ["cd", cd],
  [
    "ping",
    (_, args) => {
      // `-c 4` のようなオプションは、相手の名前ではない
      const host = args.find((arg) => /^[^-].*[a-z.]/i.test(arg)) ?? "silmo";
      return reply(
        text(`PING ${host} (yokohama): 56 data bytes`),
        text(`64 bytes from yokohama: time=${REPLY_WITHIN}`),
        row("contact", "返事はフォームからがいちばん確実です", "contact"),
      );
    },
  ],
  [
    "docker",
    () =>
      reply(
        error("sh: docker: not found"),
        row("exit", "ここはコンテナの中です。docker を使うなら外へ", "exit"),
      ),
  ],
  [
    "rm",
    ({ data }) =>
      reply(
        error(
          `rm: ${toYears(data.careerMonths)}年分の経歴は消せません: Permission denied`,
        ),
      ),
  ],
  [
    "sl",
    () =>
      reply(
        { kind: "train" },
        muted("ls の打ち間違いには、機関車が走ります。"),
      ),
  ],
  [
    "make",
    (_, [target = "all"]) =>
      reply(
        error(`make: *** No rule to make target '${target}'.  Stop.`),
        muted(
          target === "coffee"
            ? "418 I'm a teapot. お茶なら淹れられます。"
            : "作るのはWebです。",
        ),
      ),
  ],
  ["pwd", () => reply(text(WORKING_FOLDER))],
  ["echo", (_, args) => reply(text(args.join(" ")))],
  [
    "date",
    ({ data, now }) =>
      reply(
        text(now.toString()),
        muted(`Webの仕事を始めて${toYears(data.careerMonths) + 1}年目です。`),
      ),
  ],
  ["fortune", ({ motd }) => reply(ok(motd))],
  [
    "silmo",
    () =>
      reply(
        muted("silmoはこのコンテナそのものです。"),
        row("help", "コマンドの一覧を出す", "help"),
      ),
  ],
  [
    "top",
    () =>
      reply(
        text("  PID COMMAND     %CPU"),
        text("    1 締め切り    98.0"),
        text("    2 コーヒー     1.5"),
        text("    3 余裕         0.5"),
      ),
  ],
  [
    "man",
    ({ data }) =>
      reply(
        text("SILMO(1)", "strong"),
        text(`NAME      silmo - ${data.profile.title}`),
        text("SYNOPSIS  silmo [--next] [--nuxt] [--lead] problem"),
        row("SEE ALSO", "help", "help"),
      ),
  ],
];
