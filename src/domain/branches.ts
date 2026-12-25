// 仕様: SCR-play
import type { Problem, SiteFile } from "./files";

type Bugfix = {
  name: string;
  /** 切り替えている間だけツリーに増える、バグったファイル */
  files: readonly {
    file: string;
    source: string;
    problems: readonly Problem[];
  }[];
};

const error = (
  line: number,
  text: string,
  message: string,
  rule: string,
): Problem => ({
  level: "error",
  line,
  text,
  message,
  rule,
});
const warning = (...args: Parameters<typeof error>): Problem => ({
  ...error(...args),
  level: "warning",
});

/** 「はじめに」で始まる短い文を、UTF-8 で保存して Shift_JIS で開いたもの */
const MOJIBAKE = `# 縺ｯ縺倥ａ縺ｫ

縺薙�ｮ繝輔ぃ繧､繝ｫ縺ｯ縲∵枚蟄励さ繝ｼ繝峨ｒ髢馴＆縺医※髢九°繧後※縺�縺ｾ縺吶�

隱ｭ繧√※縺�繧九≠縺ｪ縺溘�ｯ縲√°縺ｪ繧翫�ｮ邨碁ｨ楢�縺ｧ縺吶�

- 菫晏ｭ倥☆繧九→縺阪�ｯ UTF-8 縺ｧ
- 邏榊刀縺吶ｋ縺ｨ縺阪ｂ UTF-8 縺ｧ
- 縲梧枚蟄怜喧縺代＠縺ｦ縺ｾ縺吶阪�ｮ繧ｹ繧ｯ繧ｷ繝ｧ縺ｯ縲∵枚蟄怜喧縺代＠縺溘∪縺ｾ騾√ｋ

逶ｴ縺玲婿繧堤衍縺｣縺ｦ縺�繧倶ｺｺ縺ｯ縲√ｂ縺�騾閨ｷ縺励∪縺励◆縲�
`;

const MOJIBAKE_PROBLEMS = [
  error(
    1,
    "縺ｯ縺倥ａ縺ｫ",
    "文字化けしています。もとは「はじめに」でした。",
    "silmo-lint(no-mojibake)",
  ),
  error(
    3,
    "縺薙�ｮ繝輔ぃ繧､繝ｫ",
    "この行は、もう元に戻せません。",
    "silmo-lint(no-mojibake)",
  ),
  warning(
    5,
    "隱ｭ繧√※縺�繧九≠縺ｪ縺溘�ｯ",
    "声に出して読めません。",
    "silmo-lint(readable)",
  ),
  warning(7, "UTF-8", "読めるのは、ここだけです。", "silmo-lint(readable)"),
  error(
    11,
    "逶ｴ縺玲婿",
    "直し方を知っている人は、もう退職しました。",
    "silmo-lint(bus-factor)",
  ),
];

const CONFLICT = `# README

<<<<<<< HEAD
フロントエンドが得意です。
=======
フロントエンドも得意です。
<<<<<<< bugfix/merge-conflict
バックエンドも、できます。
=======
バックエンドも、できまふ。
>>>>>>> 3b9c7d1 (とりあえず両方残す)
>>>>>>> e40d6a2 (直したはず)

## 連絡先

<<<<<<< HEAD
<<<<<<< HEAD
フォームからどうぞ。
=======
フォームからどうぞ。
>>>>>>> 90ad4b3 (どこが違うのか分からない)
=======
>>>>>>> 5e7f2c8 (コンフリクト解消)
>>>>>>> 5e7f2c8 (コンフリクト解消 2)
>>>>>>> c2e81fa (頭が痛い)
`;

const CONFLICT_PROBLEMS = [
  // 印の行の文は、TypeScript の本物のエラー
  ...CONFLICT.split("\n").flatMap((line, i) =>
    /^[<=>]{7}/.test(line)
      ? [error(i + 1, line, "マージ競合マーカーが検出されました。", "ts(1185)")]
      : [],
  ),
  warning(
    10,
    "できまふ",
    "打ち間違いです。レビューは通っています。",
    "silmo-lint(no-typo)",
  ),
  warning(
    20,
    "フォームからどうぞ。",
    "18行目と同じです。どちらを残しても変わりません。",
    "silmo-lint(no-dupe)",
  ),
];

/** 下の `ts(...)` と `eslint(...)` の文は、このソースを本物の tsc と ESLint に通して出たもの */
const UNDEFINED = `// コピペ元では動いていたコードです
const bugs: 0 = 7; // 1つ直したら増えました

const name: string = undefined;
const title: string = {};
const years: number = 'いっぱい';
const silmo = { name, title, years };

function greet(user) {
  return \`こんにちは、\${user.name}さん。\${user.title}と申します。\`;
}

var cart: any = -1;
greet();
console.log(greet(silmo));
// => こんにちは、undefinedさん。[object Object]と申します。
silmo.元気.start();
const updated = new Date('さっき').toLocalString();
// @ts-ignore 消すと赤くなるので消さないこと
const released: Date = 'たぶん昨日';

export default silmo;
`;

const UNDEFINED_PROBLEMS = [
  error(
    2,
    "bugs",
    "型 '7' を型 '0' に割り当てることはできません。",
    "ts(2322)",
  ),
  error(
    4,
    "name",
    "型 'undefined' を型 'string' に割り当てることはできません。",
    "ts(2322)",
  ),
  error(
    5,
    "title",
    "型 '{}' を型 'string' に割り当てることはできません。",
    "ts(2322)",
  ),
  error(
    6,
    "years",
    "型 'string' を型 'number' に割り当てることはできません。",
    "ts(2322)",
  ),
  error(
    9,
    "user",
    "パラメーター 'user' の型は暗黙的に 'any' になります。",
    "ts(7006)",
  ),
  error(
    13,
    "var cart: any = -1;",
    "Unexpected var, use let or const instead.",
    "eslint(no-var)",
  ),
  error(
    14,
    "greet",
    "1 個の引数が必要ですが、0 個指定されました。",
    "ts(2554)",
  ),
  error(
    17,
    "元気",
    "プロパティ '元気' は型 '{ name: string; title: string; years: number; }' に存在しません。",
    "ts(2339)",
  ),
  error(
    18,
    "toLocalString",
    "プロパティ 'toLocalString' は型 'Date' に存在していません。'toLocaleString' ですか?",
    "ts(2551)",
  ),
  warning(
    20,
    "released",
    "'released' is assigned a value but never used.",
    "eslint(no-unused-vars)",
  ),
];

const FINAL = `# 最新はこちらではありません。skills_最終_v3.yml を見てください（消しました）
frontend:
  - name: TypeScript
    level: 5
  - name: TypeScript
    level: 4
  - name: ＴｙｐｅＳｃｒｉｐｔ
    level: "５"
any: any
# NO（ノルウェー）と書いたはずでした
country: false
# 22:22と書いたはずでした
meeting: 1342
# 1.10と書いたはずでした
version: 1.1
フロント:
      - name: 上と同じ
   level:5
\tここだけタブです
# この下は消すと動かなくなるので消さないこと

`;

const FINAL_PROBLEMS = [
  warning(
    1,
    "skills_最終_v3.yml",
    "ファイルが見つかりません。消したので。",
    "silmo-lint(no-dead-link)",
  ),
  warning(5, "TypeScript", "2つ目のTypeScriptです。", "silmo-lint(no-dupe)"),
  error(
    7,
    "ＴｙｐｅＳｃｒｉｐｔ",
    "全角です。3つ目のTypeScriptです。",
    "silmo-lint(no-zenkaku)",
  ),
  error(8, '"５"', "数字に見えますが、文字です。", "silmo-lint(no-zenkaku)"),
  warning(
    11,
    "false",
    "ノルウェーが「いいえ」になっています。",
    "silmo-lint(norway)",
  ),
  warning(
    13,
    "1342",
    "22時22分が、1342分になっています。",
    "silmo-lint(sexagesimal)",
  ),
  warning(15, "1.1", "1.10が1.1に下がりました。", "silmo-lint(semver)"),
  // yamllint の行は、本物の yamllint が出す文
  error(
    17,
    "- name: 上と同じ",
    "wrong indentation: expected 2 but found 6",
    "yamllint(indentation)",
  ),
  error(
    18,
    "level:5",
    "syntax error: expected <block end>, but found '<scalar>'",
    "yamllint(syntax)",
  ),
  error(
    19,
    "ここだけタブです",
    "syntax error: found character '\\t' that cannot start any token",
    "yamllint(syntax)",
  ),
  warning(20, "この下", "この下には何もありません。", "silmo-lint(no-ghost)"),
];

/** ダミーのブランチ。main のほかに、いつでも切り替えられる */
export const BUGFIX_BRANCHES: readonly Bugfix[] = [
  {
    name: "bugfix/mojibake",
    files: [
      {
        file: "縺ｯ縺倥ａ縺ｫ.md",
        source: MOJIBAKE,
        problems: MOJIBAKE_PROBLEMS,
      },
    ],
  },
  {
    name: "bugfix/merge-conflict",
    files: [
      {
        file: "README_BACKUP_4127.md",
        source: CONFLICT,
        problems: CONFLICT_PROBLEMS,
      },
    ],
  },
  {
    name: "bugfix/undefined",
    files: [
      { file: "undefined.ts", source: UNDEFINED, problems: UNDEFINED_PROBLEMS },
    ],
  },
  {
    name: "bugfix/final",
    files: [
      {
        file: "skills_最終_v2_本当の最終.yml",
        source: FINAL,
        problems: FINAL_PROBLEMS,
      },
    ],
  },
];

/** そのブランチだけにあるファイル。住所はないので、開いても住所は変わらない */
export function filesOnlyOn(branch: string): SiteFile[] {
  const files =
    BUGFIX_BRANCHES.find(({ name }) => name === branch)?.files ?? [];
  return files.map(({ file, problems }) => ({ file, path: null, problems }));
}

/** ツリーに出せる数の上限。2桁になると、長い名前が切れる */
const MAX_BADGE = 9;

/** ツリーのファイルの横に出す、問題の数 */
export const problemBadge = (count: number) =>
  count > MAX_BADGE ? `${MAX_BADGE}+` : String(count);

/** エラーと警告の数 */
export function countProblems(files: readonly SiteFile[]) {
  const problems = files.flatMap((item) => item.problems ?? []);
  const errors = problems.filter(({ level }) => level === "error").length;
  return { errors, warnings: problems.length - errors };
}
