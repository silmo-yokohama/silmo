// 仕様: SCR-terminal
import { describe, expect, test } from 'vitest';

import { listFiles } from '../files';
import { formatUptime, projectStatus, runCommand } from './commands';
import type { CommandContext, OutputLine, Shell, TerminalData } from './lines';

const works = [
  {
    id: 'ec-renewal',
    origin: 'full',
    title: 'EC の刷新',
    role: 'リード',
    period: { start: '2024-04' },
  },
  {
    id: 'old-tool',
    origin: 'full',
    title: '古い道具',
    role: '開発',
    period: { start: '2020-01', end: '2021-12' },
  },
] as const;
const projects = [{ id: 'app', name: 'アプリ', status: 'active', stack: ['Next.js'] }] as const;

const data: TerminalData = {
  files: listFiles(works, projects),
  works,
  projects,
  profile: { handle: 'silmo', title: 'エンジニア' },
  years: 4,
  freelanceYears: 3,
  build: {
    version: '1.0.0',
    framework: 'Next.js 16',
    branch: 'main',
    commit: 'abc1234',
    deployedAt: '2026-12-20T00:00:00.000Z',
  },
  branch: 'main',
};

const run = (input: string, shell: Partial<Shell> = {}, extra: Partial<CommandContext> = {}) =>
  runCommand(input, {
    data,
    shell: { place: 'container', up: true, ...shell },
    history: [],
    now: new Date('2026-12-22T01:05:00.000Z'),
    motd: 'ひとこと',
    random: () => 0.5,
    ...extra,
  });

const words = (lines: readonly OutputLine[]) =>
  lines.map((line) => ('text' in line ? line.text : '')).join('\n');
const commands = (lines: readonly OutputLine[]) =>
  lines.flatMap((line) => (line.kind === 'row' ? [line.command] : []));

describe('ファイルを開くコマンド', () => {
  test.each([
    ['whoami', 'README.md'],
    ['skills', 'skills.yml'],
    ['learning', 'learning.md'],
    ['contact', 'CONTACT.md'],
    ['settings', 'settings.json'],
    ['mail -s "案件のご相談" silmo', 'CONTACT.md'],
    ['works ec-renewal', 'works/ec-renewal.md'],
    ['works 2', 'works/old-tool.md'],
    ['projects app', 'projects/app.md'],
    ['code skills.yml', 'skills.yml'],
    ['code ./works/ec-renewal.md', 'works/ec-renewal.md'],
    ['code works/', 'works/README.md'],
    ['code package.json', 'package.json'],
    ['  code   README.md  ', 'README.md'],
  ])('%s で %s を開く', (input, file) => {
    expect(run(input).open).toBe(file);
  });

  test('whoami は、ターミナルにも一言出す', () => {
    expect(words(run('whoami').lines)).toContain('エンジニア');
  });

  test.each(['works nothing', 'works 0', 'works 3', 'projects 9', 'code nothing.md', 'code'])(
    '%s は開かず、間違いだと出す。ない住所へ移ると、ターミナルが消えるため',
    (input) => {
      const result = run(input);
      expect(result.open).toBeUndefined();
      expect(result.lines[0]).toMatchObject({ kind: 'text', tone: 'error' });
    },
  );
});

describe('一覧と中身を出すコマンド', () => {
  test('works は、全部の業務経歴を、押すと開く行で出す。画面は開かない', () => {
    const result = run('works');
    expect(result.open).toBeUndefined();
    expect(commands(result.lines)).toEqual(['works ec-renewal', 'works old-tool']);
  });

  test('projects は、STATUS の列をつけて出す', () => {
    const { lines } = run('projects');
    expect(lines[0]).toMatchObject({ kind: 'header', label: 'STATUS' });
    expect(commands(lines)).toEqual(['projects app']);
  });

  test('cat は、ファイルを開かずに中身を出す', () => {
    expect(run('cat works/ec-renewal.md')).toEqual({ lines: [], cat: 'works/ec-renewal.md' });
    expect(run('cat works').cat).toBeUndefined();
    expect(run('cat nothing').lines[0]).toMatchObject({ tone: 'error' });
  });

  test('ls は、フォルダとファイルを出す。`.` で始まるものは -a を付けたときだけ', () => {
    expect(commands(run('ls').lines)).toContain('ls works');
    expect(commands(run('ls').lines)).not.toContain('code .gitignore');
    expect(commands(run('ls -a').lines)).toContain('code .gitignore');
    expect(commands(run('ls -a').lines)).not.toContain('code settings.json');
    expect(commands(run('ls works/').lines)).toEqual([
      'code works/README.md',
      'code works/ec-renewal.md',
      'code works/old-tool.md',
    ]);
    expect(run('ls nothing').lines[0]).toMatchObject({ tone: 'error' });
  });

  test('uname -a と cat /etc/os-release は、実際のビルドの版、コミット、日時を出す', () => {
    const release = run('cat /etc/os-release').lines[0];
    const source = release.kind === 'source' ? release.source : '';
    for (const shown of [words(run('uname -a').lines), source]) {
      expect(shown).toContain('1.0.0');
      expect(shown).toContain('abc1234');
      expect(shown).toContain('2026-12-20 09:00 JST');
    }
  });

  test('uptime は、最後のデプロイからの時間を出す', () => {
    expect(words(run('uptime').lines)).toContain('up 2 days, 1:05');
    expect(formatUptime('2026-12-22T01:00:00.000Z', new Date('2026-12-22T01:05:30.000Z'))).toBe(
      'up 0:05',
    );
  });

  test('history は、打ったコマンドを古い順に出す', () => {
    const { lines } = run('history', {}, { history: ['help', 'works'] });
    expect(commands(lines)).toEqual(['help', 'works']);
  });

  test('help に並ぶ行は、どれも打てるコマンドになっている', () => {
    for (const command of commands(run('help').lines)) {
      expect(words(run(command).lines)).not.toContain('not found');
    }
  });

  test('clear は、画面を消す', () => {
    expect(run('clear')).toEqual({ lines: [], clear: true });
    expect(run('clear', { place: 'host' }).clear).toBe(true);
  });
});

describe('打ち間違い', () => {
  test('近いコマンドがあれば「もしかして」で出す。後ろの言葉は残す', () => {
    expect(commands(run('wrks 1').lines)).toEqual(['works 1']);
    expect(commands(run('hlep').lines)).toEqual(['help']);
  });

  test('近いものがなければ help を勧める', () => {
    expect(commands(run('kubernetes').lines)).toEqual(['help']);
  });

  test('何も打たなければ、何も出さない', () => {
    expect(run('   ')).toEqual({ lines: [] });
  });
});

describe('外のシェル', () => {
  test('exit で外に出て、docker compose exec で戻る', () => {
    expect(run('exit').shell).toEqual({ place: 'host' });
    expect(run('docker compose exec silmo sh', { place: 'host' }).shell).toEqual({
      place: 'container',
    });
  });

  test('止めたコンテナには入れない。up してから入る', () => {
    const down = { place: 'host', up: false } as const;
    expect(run('docker compose down', { place: 'host' }).shell).toEqual({ up: false });
    expect(run('docker compose exec silmo sh', down).shell).toBeUndefined();
    expect(run('docker compose up -d', down).shell).toEqual({ up: true });
  });

  test('docker ps は、動いているときだけコンテナを出し、年数は業務経歴から数えたものにする', () => {
    expect(words(run('docker ps', { place: 'host' }).lines)).toContain('Up 4 years');
    expect(run('docker ps', { place: 'host', up: false }).lines).toHaveLength(1);
  });

  test('外では、中のコマンドは動かない', () => {
    const result = run('works 1', { place: 'host' });
    expect(result.open).toBeUndefined();
    expect(commands(result.lines)).toEqual(['docker compose exec silmo sh']);
  });
});

describe('個人開発の STATUS', () => {
  const now = new Date('2026-12-22T00:00:00.000Z');
  test.each([
    [{ status: 'active', period: { start: '2026-12' } }, 'Up 1 month'],
    [{ status: 'active', period: { start: '2026-01' } }, 'Up 1 year'],
    [{ status: 'active', period: { start: '2024-01' } }, 'Up 3 years'],
    [{ status: 'paused', period: { start: '2026-11' } }, 'Up 2 months (Paused)'],
    [{ status: 'archived', period: { start: '2024-01', end: '2024-05' } }, 'Exited (0)'],
    [{ status: 'active' }, 'Up'],
    [{}, '-'],
  ] as const)('%o は %s', (project, status) => {
    expect(projectStatus(project, now)).toBe(status);
  });
});
