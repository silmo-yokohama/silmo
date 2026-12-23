// 仕様: SCR-common, SCR-play, SCR-settings
// 設計: ARC-pages
import { WORKSPACE } from "./site";

/** ソースの色分けに使う、ファイルの種類 */
export type Language =
  | "markdown"
  | "yaml"
  | "json"
  | "python"
  | "docker"
  | "typescript"
  | "text";

/** linter や型の検査が見つけたことにする問題。`text` は、その行の中で波線を引く所 */
export type Problem = {
  level: "error" | "warning";
  line: number;
  text: string;
  message: string;
  rule: string;
};

/** 住所のあるファイル。`path` は住所、`label` は中身の呼び名 */
export type PageFile = {
  file: string;
  path: string;
  label: string;
  problems?: undefined;
};

/** 遊びのファイルと、設定。住所がないので、開いても住所を変えず、検索にも出さない */
type LocalFile = {
  file: string;
  path: null;
  label?: undefined;
  /** ブランチ遊びで増えた、バグったファイルにだけある */
  problems?: readonly Problem[];
};

/** サイトで開けるファイル */
export type SiteFile = PageFile | LocalFile;

/** トップのファイル。タブを全部閉じたときも、ここへ戻る */
export const README = "README.md";

/** ジョークスクリプトを置くフォルダ */
export const SCRIPT_FOLDER = "_script";

/** 遊びのファイルの道筋。ここに足すと、ツリーと `ls` に並ぶ */
const PLAY_FILES = {
  compose: "compose.yaml",
  dockerfile: "Dockerfile",
  package: "package.json",
  gitignore: ".gitignore",
  soreppoi: `${SCRIPT_FOLDER}/soreppoi.py`,
  neko: `${SCRIPT_FOLDER}/neko.py`,
} as const;

/** いつもある遊びのファイル。中身を持つ側をこの型にして、ツリーに並ばないファイルを持てなくする */
export type PlayFileName = (typeof PLAY_FILES)[keyof typeof PLAY_FILES];

/**
 * いつもあるファイルの道筋。ほかのコードでは文字で書かず、ここから使う。
 * ポリシーと規約の文の中のリンクと、画面の言葉としての名前は、文のまま書く。リンク先があるかは `legal.test.ts` で確かめる
 */
export const FILES = {
  readme: README,
  contact: "CONTACT.md",
  works: `works/${README}`,
  projects: `projects/${README}`,
  skills: "skills.yml",
  learning: "learning.md",
  privacy: "PRIVACY.md",
  terms: "TERMS.md",
  settings: "settings.json",
  ...PLAY_FILES,
} as const;

/** 1件ずつのファイルを入れるフォルダ */
const ENTRY_FOLDERS = ["works", "projects"] as const;
type EntryFolder = (typeof ENTRY_FOLDERS)[number];

const entryFile = (folder: EntryFolder, id: string) => `${folder}/${id}.md`;

/** 業務経歴1件のファイル */
export const workFile = (id: string) => entryFile("works", id);
/** 個人開発1件のファイル */
export const projectFile = (id: string) => entryFile("projects", id);

/** ファイルの道筋から、どの1件かを読む。`workFile` と `projectFile` の逆。1件のファイルでなければ `undefined` */
export function toEntry(
  file: string,
): { folder: EntryFolder; id: string } | undefined {
  const [parent, name, ...rest] = file.split("/");
  const folder = ENTRY_FOLDERS.find((entry) => entry === parent);
  if (
    !folder ||
    !name?.endsWith(".md") ||
    name === README ||
    name === ".md" ||
    rest.length > 0
  ) {
    return undefined;
  }
  return { folder, id: name.slice(0, -".md".length) };
}

/** ファイルの道筋から住所を作る。`.md` だけ外し、フォルダの README.md はフォルダの住所にする */
export function toPath(file: string): string {
  if (file === README) return "/";
  if (file.endsWith(`/${README}`))
    return `/${file.slice(0, -README.length - 1)}`;
  if (!file.endsWith(".md")) return `/${file}`;
  const name = file.slice(0, -".md".length);
  // 一番上の大文字のファイル（CONTACT.md など）は、住所では小文字にする
  return `/${name.includes("/") ? name : name.toLowerCase()}`;
}

/** 文に書いたリンクの行き先。サイトの中ならファイルの道筋、外なら住所で書いてある */
export const toHref = (link: string) =>
  link.startsWith("https://") ? link : toPath(link);

/** 住所から、開くファイルを探す。`/readme` は `/` と同じファイル。ない住所なら `undefined` */
export function findByPath(
  files: readonly SiteFile[],
  pathname: string,
): PageFile | undefined {
  const path = pathname === "/readme" ? "/" : pathname;
  return files.find((item): item is PageFile => item.path === path);
}

const EXTENSIONS = new Map<string, Language>([
  ["md", "markdown"],
  ["yml", "yaml"],
  ["yaml", "yaml"],
  ["json", "json"],
  ["py", "python"],
  ["ts", "typescript"],
]);

export function languageOf(file: string): Language {
  if (file === FILES.dockerfile) return "docker";
  const extension = file.slice(file.lastIndexOf(".") + 1);
  return EXTENSIONS.get(extension) ?? "text";
}

/** ファイルの種類の印。文字だけで作り、VS Code のアイコンは使わない */
export const BADGES: Record<Language, string> = {
  markdown: "MD",
  yaml: "YML",
  json: "{ }",
  python: "PY",
  docker: "DOC",
  typescript: "TS",
  // 今あるのは .gitignore だけ
  text: "GIT",
};

/** ファイルの名前だけ（フォルダを外す） */
export const baseName = (file: string) => file.slice(file.lastIndexOf("/") + 1);

/** 開いたファイルを、整えた画面で見せるか、書いてある文のまま見せるか */
export type ViewMode = "preview" | "source";

/** タブやパンくずに出す名前。設定だけは、ファイルの名前だと何か分からないので、呼び名で出す。表示を渡すと、ソースのときだけファイルの名前にする */
export const titleOf = (file: string, mode: ViewMode = "preview") =>
  file === FILES.settings && mode === "preview" ? "設定" : file;

const CRUMB = " › ";

/** パンくずの頭。スマホの上のバーでは、このあとにファイルの道筋をそのまま続ける */
export const BREADCRUMB_ROOT = `${WORKSPACE}${CRUMB}`;

/** 開いているファイルのパンくず。本文の上と、共有したときの画像に出す */
export const breadcrumb = (file: string) =>
  BREADCRUMB_ROOT + file.split("/").join(CRUMB);

const page = (file: string, label: string): PageFile => ({
  file,
  path: toPath(file),
  label,
});

type Entries = [
  works: readonly { id: string; title: string }[],
  projects: readonly { id: string; name: string }[],
];

/** 住所のある全部のファイル */
export function listPages(...[works, projects]: Entries): PageFile[] {
  return [
    page(README, "自己紹介"),
    page(FILES.contact, "お問い合わせ"),
    page(FILES.works, "業務経歴の一覧"),
    ...works.map(({ id, title }) => page(workFile(id), title)),
    page(FILES.projects, "個人開発の一覧"),
    ...projects.map(({ id, name }) => page(projectFile(id), name)),
    page(FILES.skills, "スキル"),
    page(FILES.learning, "学習の記録"),
    page(FILES.privacy, "プライバシーポリシー"),
    page(FILES.terms, "利用規約"),
  ];
}

/** 開ける全部のファイル。並びは toTree で決める */
export const listFiles = (...entries: Entries): SiteFile[] => [
  ...listPages(...entries),
  ...[...Object.values(PLAY_FILES), FILES.settings].map((file) => ({
    file,
    path: null,
  })),
];

export type TreeNode =
  | { type: "folder"; name: string; children: SiteFile[] }
  | { type: "file"; item: SiteFile };

/** 大文字と小文字を分けない。数字は、item2 が item10 より先になるように大きさで比べる */
const collator = new Intl.Collator("en", {
  numeric: true,
  sensitivity: "base",
});

/** 最初に読んでほしい README.md だけを一番上に置き、ほかは名前順にする */
function compareNames(a: string, b: string): number {
  const first = Number(b === README) - Number(a === README);
  return first || collator.compare(a, b);
}

/**
 * ファイルをフォルダごとにまとめ、フォルダを先にして名前順に並べる。フォルダは1段だけ。
 * 設定はサイトの中身ではないので、並べない
 */
export function toTree(files: readonly SiteFile[]): TreeNode[] {
  // Object.groupBy と toSorted は、動くように作るブラウザ（OVW-quality）の古いほうにないので使わない
  const sorted = files
    .filter(({ file }) => file !== FILES.settings)
    .sort((a, b) => compareNames(baseName(a.file), baseName(b.file)));
  const folderOf = ({ file }: SiteFile) =>
    file.slice(0, Math.max(0, file.indexOf("/")));
  const folders = [...new Set(sorted.map(folderOf))]
    .filter((name) => name !== "")
    .sort(compareNames);
  return [
    ...folders.map((name) => ({
      type: "folder" as const,
      name,
      children: sorted.filter((item) => folderOf(item) === name),
    })),
    ...sorted
      .filter((item) => folderOf(item) === "")
      .map((item) => ({ type: "file" as const, item })),
  ];
}
