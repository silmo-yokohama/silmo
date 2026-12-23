// 仕様: SCR-common

/** ソースの色分けに使う、ファイルの種類 */
export type Language = "markdown" | "yaml";

/** ツリーに並ぶファイル。`path` は住所、`label` は中身の呼び名 */
export type SiteFile = { file: string; path: string; label: string };

/** トップのファイル。タブを全部閉じたときも、ここへ戻る */
export const README = "README.md";

/** 業務経歴1件のファイル */
export const workFile = (id: string) => `works/${id}.md`;
/** 個人開発1件のファイル */
export const projectFile = (id: string) => `projects/${id}.md`;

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
): SiteFile | undefined {
  const path = pathname === "/readme" ? "/" : pathname;
  return files.find((item) => item.path === path);
}

export function languageOf(file: string): Language {
  return file.endsWith(".md") ? "markdown" : "yaml";
}

/** ファイルの名前だけ（フォルダを外す） */
export const baseName = (file: string) => file.slice(file.lastIndexOf("/") + 1);

const page = (file: string, label: string): SiteFile => ({
  file,
  path: toPath(file),
  label,
});

/** サイトの全部のファイル。ツリーの並びは toTree で決める */
export function listFiles(
  works: readonly { id: string; title: string }[],
  projects: readonly { id: string; name: string }[],
): SiteFile[] {
  return [
    page(README, "自己紹介"),
    page("CONTACT.md", "お問い合わせ"),
    page("works/README.md", "業務経歴の一覧"),
    ...works.map(({ id, title }) => page(workFile(id), title)),
    page("projects/README.md", "個人開発の一覧"),
    ...projects.map(({ id, name }) => page(projectFile(id), name)),
    page("skills.yml", "スキル"),
    page("learning.md", "学習の記録"),
    page("PRIVACY.md", "プライバシーポリシー"),
    page("TERMS.md", "利用規約"),
  ];
}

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

/** ファイルをフォルダごとにまとめ、フォルダを先にして名前順に並べる。フォルダは1段だけ */
export function toTree(files: readonly SiteFile[]): TreeNode[] {
  // Object.groupBy と toSorted は、動くように作るブラウザ（OVW-quality）の古いほうにないので使わない
  const sorted = [...files].sort((a, b) =>
    compareNames(baseName(a.file), baseName(b.file)),
  );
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
