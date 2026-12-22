// 仕様: SCR-common
import { SETTINGS_FILE } from './settings';
import { scriptFile, SCRIPTS } from './terminal/scripts';

/**
 * エディタの画面を置く住所。作っている間は仮の住所に置き、公開のときに空にする。
 * 仮の間は本番に出ない（next.config.ts の pageExtensions）
 */
export const EDITOR_BASE = '/editor';

export type Language = 'markdown' | 'yaml' | 'json' | 'python' | 'docker' | 'typescript' | 'text';

/** linter や型の検査が見つけたことにする問題。`text` は、その行の中で波線を引く所 */
export type Problem = {
  level: 'error' | 'warning';
  line: number;
  text: string;
  message: string;
  rule: string;
};

/** ツリーに並ぶファイル。`path` は住所で、住所のないファイルは `null` */
export type SiteFile = {
  file: string;
  path: string | null;
  label?: string;
  /** ツリーと `ls` に出さないもの。サイトの中身ではなく、見る人ごとの設定なので */
  hidden?: true;
  /** ブランチ遊びで増えた、バグったファイルにだけある */
  problems?: readonly Problem[];
};

/** ファイルの道筋から住所を作る。`.md` だけ外し、フォルダの README.md はフォルダの住所にする */
export function toPath(file: string): string {
  if (file === 'README.md') return '/';
  if (file.endsWith('/README.md')) return `/${file.slice(0, -'/README.md'.length)}`;
  if (!file.endsWith('.md')) return `/${file}`;
  const name = file.slice(0, -'.md'.length);
  // 一番上の大文字のファイル（CONTACT.md など）は、住所では小文字にする
  return `/${name.includes('/') ? name : name.toLowerCase()}`;
}

/** 画面のリンクに使う住所。仮の置き場所を頭に付ける */
export function toHref(path: string): string {
  if (path === '/') return EDITOR_BASE || '/';
  return `${EDITOR_BASE}${path}`;
}

/** ブラウザの住所から、仮の置き場所を外す。`/readme` は `/` と同じファイル */
export function fromPathname(pathname: string): string {
  const path = pathname.slice(EDITOR_BASE.length) || '/';
  return path === '/readme' ? '/' : path;
}

export function languageOf(file: string): Language {
  if (file.endsWith('.md')) return 'markdown';
  if (/\.ya?ml$/.test(file)) return 'yaml';
  if (file.endsWith('.py')) return 'python';
  if (file.endsWith('.ts')) return 'typescript';
  if (file === 'Dockerfile') return 'docker';
  return file.endsWith('.json') ? 'json' : 'text';
}

/** エラーと警告の数 */
export function countProblems(files: readonly SiteFile[]) {
  const problems = files.flatMap((item) => item.problems ?? []);
  const errors = problems.filter(({ level }) => level === 'error').length;
  return { errors, warnings: problems.length - errors };
}

const page = (file: string, label?: string): SiteFile => ({ file, path: toPath(file), label });
const noPath = (file: string): SiteFile => ({ file, path: null });

/** サイトの全部のファイル。並びがそのままツリーの並びになる */
export function listFiles(
  works: readonly { id: string; title: string }[],
  projects: readonly { id: string; name: string }[],
): SiteFile[] {
  return [
    ...SCRIPTS.map(({ name }) => noPath(scriptFile(name))),
    page('works/README.md', '業務経歴の一覧'),
    ...works.map((work) => page(`works/${work.id}.md`, work.title)),
    page('projects/README.md', '個人開発の一覧'),
    ...projects.map((project) => page(`projects/${project.id}.md`, project.name)),
    page('README.md', '自己紹介'),
    page('CONTACT.md', 'お問い合わせ'),
    page('skills.yml', 'スキル'),
    page('learning.md', '学習の記録'),
    page('PRIVACY.md', 'プライバシーポリシー'),
    page('TERMS.md', '利用規約'),
    noPath('CHANGELOG.md'),
    noPath('compose.yaml'),
    noPath('Dockerfile'),
    noPath('package.json'),
    noPath('.gitignore'),
    { ...noPath(SETTINGS_FILE), label: '設定', hidden: true },
  ];
}

export type TreeNode =
  | { type: 'folder'; name: string; children: SiteFile[] }
  | { type: 'file'; item: SiteFile };

/** 並べたファイルをフォルダごとにまとめる。フォルダは1段だけ */
export function toTree(files: readonly SiteFile[]): TreeNode[] {
  const nodes: TreeNode[] = [];
  for (const item of files) {
    if (item.hidden) continue;
    const [folder, rest] = item.file.split('/');
    if (!rest) {
      nodes.push({ type: 'file', item });
      continue;
    }
    const found = nodes.find((node) => node.type === 'folder' && node.name === folder);
    if (found?.type === 'folder') found.children.push(item);
    else nodes.push({ type: 'folder', name: folder, children: [item] });
  }
  return nodes;
}

/** ファイルの名前だけ（フォルダを外す） */
export const baseName = (file: string) => file.slice(file.lastIndexOf('/') + 1);

/** タブなどに出す名前。ツリーに出ないものは、ファイルの名前だと何か分からないので呼び名で出す */
export const displayName = ({ file, label, hidden }: SiteFile) =>
  hidden && label ? label : baseName(file);
