// 仕様: SCR-play
import { describe, expect, test } from 'vitest';

import { BUGFIX_BRANCHES, filesOnlyOn } from '../branches';
import { listFiles } from '../files';
import { runCommand } from './commands';
import type { CommandContext, OutputLine, TerminalData } from './lines';

const base: TerminalData = {
  files: listFiles([], []),
  works: [],
  projects: [],
  profile: { handle: 'silmo', title: 'エンジニア' },
  years: 7,
  freelanceYears: 5,
  // 本番の外では、実際のブランチは main ではない
  build: { version: '1', framework: '', branch: 'feat/a', commit: '', deployedAt: '2026-12-20' },
  branch: 'feat/a',
};
const context = (branch = base.branch): CommandContext => ({
  data: { ...base, branch, files: [...base.files, ...filesOnlyOn(branch)] },
  shell: { place: 'container', up: true },
  history: [],
  now: new Date('2026-12-22T00:00:00.000Z'),
  motd: 'ひとこと',
  random: () => 0.5,
});
const run = (input: string, branch?: string) => runCommand(input, context(branch));
const rows = (lines: readonly OutputLine[]) => lines.filter((line) => line.kind === 'row');

test('git log は、業務経歴を線つきのコミットログで出す。架空の見本は入れない', () => {
  const item = { title: '仕事', role: '開発', period: { start: '2024-04' } } as const;
  const works = [
    { ...item, id: 'real', origin: 'partial' },
    { ...item, id: 'sample', origin: 'sample' },
  ] as const;
  const { lines, open } = runCommand('git log', { ...context(), data: { ...base, works } });
  const graph = lines.find((line) => line.kind === 'graph');
  const ids = graph?.rows.flatMap((row) => (row.kind === 'commit' ? [row.work.id] : []));
  expect(ids).toEqual(['real']);
  expect(open).toBeUndefined();
});

test('ログに出る案件のブランチに切り替えようとすると、その業務経歴を開く', () => {
  const work = {
    id: 'a',
    origin: 'full',
    title: '仕事',
    role: '開発',
    period: { start: '2024-04' },
  } as const;
  const result = runCommand('git checkout work/a', {
    ...context(),
    data: { ...base, works: [work] },
  });
  expect(result.open).toBe('works/a.md');
  expect(result.branch).toBeUndefined();
});

describe('ブランチ遊び', () => {
  const [{ name: bugfix, files }] = BUGFIX_BRANCHES;

  test('git branch は、いまのブランチに印を付け、押すと切り替わる行で出す', () => {
    const branches = rows(run('git branch', bugfix).lines);
    expect(branches.map(({ command }) => command)).toEqual([
      'git checkout feat/a',
      ...BUGFIX_BRANCHES.map(({ name }) => `git checkout ${name}`),
    ]);
    expect(branches.filter(({ label }) => label === '*').map(({ text }) => text)).toEqual([bugfix]);
  });

  test.each(['git checkout', 'git switch'])('%s で切り替え、増えたファイルを出す', (command) => {
    const result = run(`${command} ${bugfix}`);
    expect(result.branch).toBe(bugfix);
    expect(rows(result.lines).map((row) => row.command)).toEqual([`code ${files[0].file}`]);
    expect(result.open).toBeUndefined();
  });

  test('増えたファイルは、切り替えている間だけ開ける', () => {
    expect(run(`code ${files[0].file}`, bugfix).open).toBe(files[0].file);
    expect(run(`code ${files[0].file}`).open).toBeUndefined();
  });

  test('main と打つと、ビルドしたときの実際のブランチに戻る', () => {
    expect(run('git checkout main', bugfix).branch).toBe('feat/a');
    expect(run('git checkout main').branch).toBeUndefined();
  });

  test('ないブランチには切り替えない', () => {
    const result = run('git checkout another-life');
    expect(result.branch).toBeUndefined();
    expect(result.lines[0]).toMatchObject({ tone: 'error' });
  });

  test('ファイルの名前は、ほかのファイルと重ならない', () => {
    const names = [
      ...base.files.map(({ file }) => file),
      ...BUGFIX_BRANCHES.flatMap((item) => item.files.map(({ file }) => file)),
    ];
    expect(new Set(names).size).toBe(names.length);
  });

  test('問題は、その行にある文を指し、1行に1つまでにする', () => {
    for (const { file, source, problems } of BUGFIX_BRANCHES.flatMap((item) => item.files)) {
      const lines = source.split('\n');
      for (const { line, text } of problems) expect(lines[line - 1], file).toContain(text);
      expect(new Set(problems.map(({ line }) => line)).size, file).toBe(problems.length);
    }
  });
});
