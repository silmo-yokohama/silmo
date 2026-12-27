// 仕様: SCR-common, SCR-readme, SCR-extensions, SCR-learning, SCR-agents, SCR-play, SCR-settings
// 設計: ARC-pages
import { WORKSPACE } from "./site";

/** ソースの色分けに使う、ファイルの種類 */
export type Language =
  | "markdown"
  | "yaml"
  | "json"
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

/** 読んでほしいファイルをまとめるフォルダ。ツリーで遊びのファイルと分けるためのもので、住所には入れない */
const DOCS_FOLDER = "docs";

/** ジョークスクリプトを置くフォルダ */
export const SCRIPT_FOLDER = "_script";

/** 遊びのファイルの道筋。ここに足すと、ツリーと `ls` に並ぶ */
const PLAY_FILES = {
  compose: "docker-compose.yaml",
  dockerfile: "Dockerfile",
  package: "package.json",
  gitignore: ".gitignore",
  soreppoi: `${SCRIPT_FOLDER}/soreppoi.ts`,
  neko: `${SCRIPT_FOLDER}/neko.ts`,
} as const;

/** いつもある遊びのファイル。中身を持つ側をこの型にして、ツリーに並ばないファイルを持てなくする */
export type PlayFileName = (typeof PLAY_FILES)[keyof typeof PLAY_FILES];

/**
 * いつもあるファイルの道筋。ほかのコードでは文字で書かず、ここから使う。
 * ポリシーと規約の文の中のリンクと、画面の言葉としての名前は、文のまま書く。リンク先があるかは `legal.test.ts` で確かめる
 */
export const FILES = {
  readme: README,
  contact: `${DOCS_FOLDER}/CONTACT.md`,
  works: `works/${README}`,
  projects: `projects/${README}`,
  skills: `${DOCS_FOLDER}/skills.yml`,
  learning: `${DOCS_FOLDER}/learning.md`,
  privacy: `${DOCS_FOLDER}/PRIVACY.md`,
  terms: `${DOCS_FOLDER}/TERMS.md`,
  agents: "AGENTS.md",
  settings: "settings.json",
  ...PLAY_FILES,
} as const;

/** 1件ずつのファイルを入れるフォルダと、画面に出すまとまりの名前。ツリーではなく、拡張機能の一覧に並べる */
export const ENTRY_GROUPS = {
  works: "業務経歴",
  projects: "個人開発",
} as const;
export type EntryFolder = keyof typeof ENTRY_GROUPS;

const isEntryFolder = (name: string): name is EntryFolder =>
  Object.hasOwn(ENTRY_GROUPS, name);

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
  if (
    parent === undefined ||
    !isEntryFolder(parent) ||
    !name?.endsWith(".md") ||
    name === README ||
    name === ".md" ||
    rest.length > 0
  ) {
    return undefined;
  }
  return { folder: parent, id: name.slice(0, -".md".length) };
}

/** 業務経歴か個人開発のファイルなら、そのフォルダ。一覧（README.md）も含む */
export function entryFolderOf(file: string): EntryFolder | undefined {
  const folder = parentOf(file);
  return isEntryFolder(folder) ? folder : undefined;
}

/** ファイルの道筋から住所を作る。`docs/` と `.md` だけ外し、フォルダの README.md はフォルダの住所にする */
export function toPath(file: string): string {
  if (parentOf(file) === DOCS_FOLDER) return toPath(baseName(file));
  if (file === README) return "/";
  if (file.endsWith(`/${README}`))
    return `/${file.slice(0, -README.length - 1)}`;
  if (!file.endsWith(".md")) return `/${file}`;
  const name = file.slice(0, -".md".length);
  // 大文字のファイル（CONTACT.md など）は、住所では小文字にする。ID は変えない
  return `/${name.includes("/") ? name : name.toLowerCase()}`;
}

/** ファイルの道筋の形。`/` や `\\` で始まるものと `:` を含むものは、外の住所になりうるので当てない */
const FILE_LINK = /^[\w.-]+(?:\/[\w.-]+)*$/;

/**
 * 文に書いたリンクの行き先。サイトの中ならファイルの道筋、外なら `https://` の住所で書いてある。
 * `docs/` の中どうしは、名前だけで書いてある。ほかの形なら `undefined`
 */
export function toHref(link: string): string | undefined {
  if (link.startsWith("https://")) return link;
  return FILE_LINK.test(link) ? toPath(link) : undefined;
}

/**
 * トップと同じファイルを開く住所。
 * `/index` は、Vercel がトップを作り直すときに、サーバーの `usePathname` に渡ってくる（https://github.com/vercel/next.js/issues/95648）。
 * 読み替えないと、枠が「見つからないファイル」のまま HTML に残る
 */
const HOME_ALIASES: readonly string[] = ["/readme", "/index"];

/** 住所から、開くファイルを探す。ない住所なら `undefined` */
export function findByPath(
  files: readonly SiteFile[],
  pathname: string,
): PageFile | undefined {
  const path = HOME_ALIASES.includes(pathname) ? "/" : pathname;
  return files.find((item): item is PageFile => item.path === path);
}

const EXTENSIONS = new Map<string, Language>([
  ["md", "markdown"],
  ["yml", "yaml"],
  ["yaml", "yaml"],
  ["json", "json"],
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
  docker: "DOC",
  typescript: "TS",
  // 今あるのは .gitignore だけ
  text: "GIT",
};

/** ファイルの名前だけ（フォルダを外す） */
export const baseName = (file: string) => file.slice(file.lastIndexOf("/") + 1);

/** ファイルが入っているフォルダ。一番上のファイルなら空の文字 */
const parentOf = (file: string) =>
  file.slice(0, Math.max(0, file.indexOf("/")));

/** 開いたファイルを、整えた画面で見せるか、書いてある文のまま見せるか */
export type ViewMode = "preview" | "source";

/** パンくずなどに出す名前。設定だけは、ファイルの名前だと何か分からないので、呼び名で出す。表示を渡すと、ソースのときだけファイルの名前にする */
export const titleOf = (file: string, mode: ViewMode = "preview") =>
  file === FILES.settings && mode === "preview" ? "設定" : file;

/** タブに出す名前。業務経歴と個人開発は、ファイルの名前の代わりに、まとまりの名前と題を出す */
export function tabNameOf({ file, label }: SiteFile): string {
  const folder = entryFolderOf(file);
  if (!folder) return baseName(titleOf(file));
  const group = ENTRY_GROUPS[folder];
  return toEntry(file) && label ? `${group}: ${label}` : group;
}

/** タブを読み上げで伝える名前。同じ名前のファイルを取り違えないように、フォルダも付ける */
export const fullTabNameOf = (tab: SiteFile): string =>
  entryFolderOf(tab.file) ? tabNameOf(tab) : titleOf(tab.file);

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
  /** 学習の記録が1件でもあるか。なければ、ファイルごと出さない（SCR-learning） */
  hasLearning: boolean,
];

/** 住所のある全部のファイル */
export function listPages(
  ...[works, projects, hasLearning]: Entries
): PageFile[] {
  return [
    page(README, "自己紹介"),
    page(FILES.contact, "お問い合わせ"),
    page(FILES.works, "業務経歴の一覧"),
    ...works.map(({ id, title }) => page(workFile(id), title)),
    page(FILES.projects, "個人開発の一覧"),
    ...projects.map(({ id, name }) => page(projectFile(id), name)),
    page(FILES.skills, "スキル"),
    ...(hasLearning ? [page(FILES.learning, "学習の記録")] : []),
    page(FILES.privacy, "プライバシーポリシー"),
    page(FILES.terms, "利用規約"),
    page(FILES.agents, "エージェント向けの指示書"),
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

/** 名前順より先に置くファイル。最初に読んでほしいものを、この順に並べる */
const FIRST_FILES: readonly string[] = [README, FILES.agents];

function compareNames(a: string, b: string): number {
  // 一覧にないものは、一覧にあるものより後ろにする
  const order = (name: string) => FIRST_FILES.indexOf(name) + 1 || Infinity;
  const [first, second] = [order(a), order(b)];
  return first === second ? collator.compare(a, b) : first - second;
}

/** 1つのフォルダの中のファイルを、並べて返す。`folder` が空の文字なら、一番上のファイル */
export const filesIn = (
  files: readonly SiteFile[],
  folder: string,
): SiteFile[] =>
  files
    .filter(({ file }) => parentOf(file) === folder)
    .sort((a, b) => compareNames(baseName(a.file), baseName(b.file)));

/**
 * ファイルをフォルダごとにまとめ、フォルダを先にして名前順に並べる。フォルダは1段だけ。
 * 業務経歴と個人開発は拡張機能の一覧に並べ、設定はサイトの中身ではないので、どちらも入れない
 */
export function toTree(files: readonly SiteFile[]): TreeNode[] {
  // Object.groupBy と toSorted は、動くように作るブラウザ（OVW-quality）の古いほうにないので使わない
  const folders = [...new Set(files.map(({ file }) => parentOf(file)))]
    .filter((name) => name !== "" && !isEntryFolder(name))
    .sort(compareNames);
  return [
    ...folders.map((name) => ({
      type: "folder" as const,
      name,
      children: filesIn(files, name),
    })),
    ...filesIn(files, "")
      .filter(({ file }) => file !== FILES.settings)
      .map((item) => ({ type: "file" as const, item })),
  ];
}
