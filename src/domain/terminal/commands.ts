// 仕様: SCR-terminal, SCR-learning, SCR-play, SCR-settings
// 設計: ARC-layers
import { formatDateTime } from "../date-time";
import { countMonths } from "../experience";
import {
  baseName,
  FILES,
  filesIn,
  projectFile,
  README,
  type SiteFile,
  toTree,
  workFile,
} from "../files";
import { SITE_HOST, SITE_URL } from "../site";
import { formatPeriod, toYearMonth } from "../year-month";
import { welcome } from "./boot";
import { chat } from "./claude";
import { closest } from "./closest";
import { wordsOf } from "./input";
import { catNda, catWithoutFile, JOKES, NDA_FILE } from "./jokes";
import {
  COMMANDS,
  CONTAINER_NAME,
  DOWN_COMMAND,
  ENTER_COMMAND,
  HOST_COMMANDS,
  isHiddenCommand,
  type OutputLine,
  resourceLine,
  row,
  type Shell,
  type Step,
  suggestion,
  type TerminalData,
  text,
  UP_COMMAND,
  upLines,
} from "./lines";
import { python, runDirectly } from "./node";
import { scriptCommand, scriptOf } from "./scripts";

/** コマンドの返事。画面を動かすところ（開く、消すなど）は、受けた側がする */
export type Result = {
  lines: OutputLine[];
  /** タブで開くファイル */
  open?: string;
  /** 中身をターミナルに出すファイル */
  cat?: string;
  clear?: true;
  shell?: Partial<Shell>;
  /** 切り替えるブランチ */
  branch?: string;
  /** 流すジョークスクリプトか、`claude` の返事。`name` は、流している間に見せる名前 */
  play?: { name: string; steps: readonly Step[] };
};

export type CommandContext = {
  data: TerminalData;
  shell: Shell;
  history: readonly string[];
  now: Date;
  /** ひとこと。打つたびに1つ選ばれている */
  motd: string;
  /** 0以上1未満の乱数 */
  random: () => number;
};

/** 間違いを1行で伝え、次に打つとよいものがあれば、押せる行で添える */
const fail = (message: string, ...next: OutputLine[]): Result => ({
  lines: [text(message, "error"), ...next],
});

/** 打った道筋を、一覧と同じ書き方にそろえる */
const normalize = (file: string) =>
  file.replace(/^(\.\/|~\/|\/)+/, "").replace(/\/+$/, "");

const isFolder = ({ files }: TerminalData, name: string) =>
  files.some(({ file }) => file.startsWith(`${name}/`));

/** 番号（1から）か ID で1件を選ぶ。数字だけの ID があれば、番号より ID を先に見る */
function pick<T extends { id: string }>(
  items: readonly T[],
  key: string,
): T | undefined {
  const numbered = /^\d+$/.test(key) ? items[Number(key) - 1] : undefined;
  return items.find(({ id }) => id === key) ?? numbered;
}

function works({ data }: CommandContext, key?: string): Result {
  if (key) {
    const work = pick(data.works, key);
    if (work) return { lines: [], open: workFile(work.id) };
    return fail(
      `works: ${key}: そんな業務経歴はありません`,
      row("works", "一覧を出す", "works"),
    );
  }
  return {
    lines: [
      text(`業務経歴${data.works.length}件。押すと開きます`, "muted"),
      ...data.works.map(({ id, title, role, period }, i) =>
        row(String(i + 1), title, `works ${id}`, {
          note: `${formatPeriod(period)} / ${role}`,
          narrow: true,
        }),
      ),
    ],
  };
}

/** `docker ps` の書き方で、動いている長さを出す */
function formatUp(months: number): string {
  const [count, unit] =
    months < 12 ? [months, "month"] : [Math.floor(months / 12), "year"];
  return `Up ${count} ${unit}${count === 1 ? "" : "s"}`;
}

/** `docker ps` の STATUS の書き方で、個人開発の状態を出す */
export function projectStatus(
  {
    status,
    period,
  }: Pick<TerminalData["projects"][number], "status" | "period">,
  now: Date,
): string {
  if (status === "archived") return "Exited (0)";
  const up = formatUp(countMonths([period], toYearMonth(now)));
  return status === "paused" ? `${up} (Paused)` : up;
}

function projects({ data, now }: CommandContext, key?: string): Result {
  if (key) {
    const project = pick(data.projects, key);
    if (project) return { lines: [], open: projectFile(project.id) };
    return fail(
      `projects: ${key}: そんな個人開発はありません`,
      row("projects", "一覧を出す", "projects"),
    );
  }
  return {
    lines: [
      { kind: "header", label: "STATUS", text: "NAME", note: "STACK" },
      ...data.projects.map((project) =>
        row(
          projectStatus(project, now),
          project.name,
          `projects ${project.id}`,
          { note: project.stack.join(", ") },
        ),
      ),
    ],
  };
}

function fileRow({ file, label }: SiteFile): OutputLine {
  if (scriptOf(file)) {
    return row("exec", `${baseName(file)}*`, scriptCommand(file));
  }
  // 開けないので、読もうとしたことにする
  const command = file === NDA_FILE ? "cat" : "code";
  return row("file", baseName(file), `${command} ${file}`, {
    ...(label && { note: label }),
  });
}

const LIST_ROW = row("ls", "一覧を出す", "ls");

function ls({ data }: CommandContext, args: readonly string[]): Result {
  const target = args.find((arg) => !arg.startsWith("-")) ?? "";
  const name = normalize(target).replace(/^[.~]$/, "");
  if (name === "") {
    const all = args.some((arg) => /^-\w*a/.test(arg));
    const files = all
      ? [...data.files, { file: NDA_FILE, path: null }]
      : data.files.filter(({ file }) => !file.startsWith("."));
    return {
      lines: toTree(files).map((node) =>
        node.type === "folder"
          ? row("dir", `${node.name}/`, `ls ${node.name}`, { note: "中を見る" })
          : fileRow(node.item),
      ),
    };
  }
  const inside = filesIn(data.files, name);
  if (inside.length > 0) return { lines: inside.map(fileRow) };
  const file = data.files.find((item) => item.file === name);
  return file
    ? { lines: [fileRow(file)] }
    : fail(`ls: ${target}: No such file or directory`);
}

function code({ data }: CommandContext, arg?: string): Result {
  if (!arg) return fail("code: ファイルの名前を付けてください", LIST_ROW);
  const name = normalize(arg);
  const file = isFolder(data, name) ? `${name}/${README}` : name;
  return data.files.some((item) => item.file === file)
    ? { lines: [], open: file }
    : fail(`code: ${arg}: No such file or directory`, LIST_ROW);
}

function osRelease({ data: { build } }: CommandContext): Result {
  return {
    lines: [
      `NAME="${CONTAINER_NAME}"`,
      `VERSION="${build.version}"`,
      `PRETTY_NAME="${SITE_HOST} ${build.version}"`,
      `BUILD_ID="${build.commit}"`,
      `VARIANT="${build.branch}"`,
      `DEPLOYED_AT="${formatDateTime(build.deployedAt)}"`,
      `HOME_URL="${SITE_URL}"`,
    ].map((line) => text(line)),
  };
}

function cat(context: CommandContext, arg?: string): Result {
  if (!arg) return catWithoutFile();
  if (arg === "/etc/os-release") return osRelease(context);
  const name = normalize(arg);
  if (name === NDA_FILE) return catNda();
  if (isFolder(context.data, name)) {
    return fail(
      `cat: ${arg}: Is a directory`,
      row("ls", `${name}/ の中を見る`, `ls ${name}`),
    );
  }
  return context.data.files.some(({ file }) => file === name)
    ? { lines: [], cat: name }
    : fail(`cat: ${arg}: No such file or directory`, LIST_ROW);
}

function uname({ data: { build } }: CommandContext, arg?: string): Result {
  const all = `${CONTAINER_NAME} ${SITE_HOST} ${build.version} #${build.commit} ${formatDateTime(build.deployedAt)}`;
  return { lines: [text(arg === "-a" ? all : CONTAINER_NAME)] };
}

/** 最後のデプロイからの時間。本物の `uptime` と同じ `up 2 days, 1:05` の形 */
export function formatUptime(deployedAt: string, now: Date): string {
  const passed = now.getTime() - new Date(deployedAt).getTime();
  // 見る人の時計が遅れていると、マイナスになる
  const minutes = Math.max(0, Math.floor(passed / 60_000));
  const days = Math.floor(minutes / (24 * 60));
  const clock = `${Math.floor(minutes / 60) % 24}:${String(minutes % 60).padStart(2, "0")}`;
  return days === 0
    ? `up ${clock}`
    : `up ${days} day${days === 1 ? "" : "s"}, ${clock}`;
}

function showHistory({ history }: CommandContext): Result {
  if (history.length === 0) {
    return { lines: [text("まだ何も打っていません。", "muted")] };
  }
  return {
    lines: history.map((command, i) =>
      row(String(i + 1), command, command, { narrow: true }),
    ),
  };
}

/** `help` と「もしかして」に出すコマンド */
const shownCommands = (data: TerminalData) =>
  COMMANDS.filter(({ name }) => !isHiddenCommand(name, data));

const help = ({ data }: CommandContext): Result => ({
  lines: [
    text("コマンドの一覧。打っても、押しても動きます", "muted"),
    ...shownCommands(data).map(({ name, summary, example }) =>
      row(name, summary, example ?? name),
    ),
    text(
      "git や npm など、普段打つコマンドもだいたい何か返ってきます。",
      "muted",
    ),
  ],
});

function notFound(
  { data }: CommandContext,
  name: string,
  args: readonly string[],
): Result {
  const guess = closest(
    name,
    shownCommands(data).map((command) => command.name),
  );
  if (!guess) return fail(`sh: ${name}: not found`);
  return fail(`sh: ${name}: not found`, suggestion([guess, ...args]));
}

export type Run = (context: CommandContext, args: readonly string[]) => Result;

const open =
  (file: string): Run =>
  () => ({ lines: [], open: file });

/** コンテナの中で動くコマンド */
const CONTAINER_COMMANDS = new Map<string, Run>([
  ...JOKES,
  ["help", help],
  [
    "whoami",
    ({ data: { profile } }) => ({
      lines: [text(`${profile.handle}: ${profile.title}`)],
      open: README,
    }),
  ],
  ["works", (context, [key]) => works(context, key)],
  ["projects", (context, [key]) => projects(context, key)],
  ["skills", open(FILES.skills)],
  ["learning", open(FILES.learning)],
  ["contact", open(FILES.contact)],
  ["mail", open(FILES.contact)],
  ["settings", open(FILES.settings)],
  ["ls", ls],
  ["code", (context, [file]) => code(context, file)],
  ["cat", (context, [file]) => cat(context, file)],
  ["uname", (context, [option]) => uname(context, option)],
  [
    "uptime",
    ({ data, now }) => ({
      lines: [
        text(formatUptime(data.build.deployedAt, now)),
        text("最後のデプロイからの時間です。", "muted"),
      ],
    }),
  ],
  [
    "exit",
    () => ({
      lines: [
        text("コンテナから出ました。コンテナは動いたままです。", "muted"),
      ],
      shell: { place: "host" },
    }),
  ],
]);

/** 名前からコマンドを探す。開くファイルが今のサイトになければ、ないものとして扱う */
const findCommand = (name: string, data: TerminalData): Run | undefined =>
  isHiddenCommand(name, data) ? undefined : CONTAINER_COMMANDS.get(name);

/** 中に入るコマンドの、同じ意味の書き方 */
const ENTER_FORMS = new RegExp(
  `^docker (compose )?exec( -\\w+)*( ${CONTAINER_NAME}( (/bin/)?(sh|bash))?)?$`,
);

function runOnHost(context: CommandContext, typed: string): Result {
  const { shell, data, motd } = context;
  // 昔の書き方も、同じものとして受ける
  const command = typed.replace(/^docker-compose\b/, "docker compose");
  const enter = row("中に入る", ENTER_COMMAND, ENTER_COMMAND);
  const next = shell.up ? enter : row("先に", UP_COMMAND, UP_COMMAND);

  if (ENTER_FORMS.test(command)) {
    return shell.up
      ? { lines: welcome(data, motd), shell: { place: "container" } }
      : fail(`service "${CONTAINER_NAME}" is not running`, next);
  }
  if (/^docker compose up( -d| --detach)?$/.test(command)) {
    return {
      lines: shell.up ? [resourceLine("container", "Running")] : upLines(),
      shell: { up: true },
    };
  }
  if (command === DOWN_COMMAND) {
    if (!shell.up) return { lines: [text("もう止まっています。", "muted")] };
    return {
      lines: [
        text("[+] Running 2/2", "muted"),
        resourceLine("container", "Removed"),
        resourceLine("network", "Removed"),
        text("経歴のボリュームは残してあります。消えません。", "muted"),
      ],
      shell: { up: false },
    };
  }
  if (/^docker ((compose )?ps|container ls)( -a| --all)?$/.test(command)) {
    const silmo = `${CONTAINER_NAME}   ${CONTAINER_NAME}:${data.build.version}    ${formatUp(data.careerMonths)}`;
    return {
      lines: [
        text("NAME    IMAGE          STATUS"),
        ...(shell.up ? [text(silmo)] : []),
      ],
    };
  }
  const [name = ""] = command.split(" ");
  if (name === "exit") {
    return { lines: [text("これより外はありません。", "muted"), next] };
  }
  if (name === "docker") {
    return fail(
      `${command}: ここでは動きません`,
      text(`使えるのは ${HOST_COMMANDS.join(" / ")} です。`, "muted"),
      next,
    );
  }
  const where =
    name === "silmo"
      ? "silmoはコンテナの中にいます。"
      : `${name} はコンテナの中にあります。`;
  const inside = findCommand(name, data) ? [text(where, "muted")] : [];
  return fail(`zsh: command not found: ${name}`, ...inside, next);
}

/** コマンド1つの返事を決める */
export function runCommand(input: string, context: CommandContext): Result {
  if (context.shell.place === "claude") return chat(input, context);
  const words = wordsOf(input);
  const [name = "", ...args] = words;
  if (name === "") return { lines: [] };
  if (name === "clear") return { lines: [], clear: true };
  if (name === "history") return showHistory(context);
  if (context.shell.place === "host") {
    return runOnHost(context, words.join(" "));
  }
  const run = findCommand(name, context.data);
  if (run) return run(context, args);
  return (
    runDirectly(context, name) ??
    python(name, args) ??
    notFound(context, name, args)
  );
}
