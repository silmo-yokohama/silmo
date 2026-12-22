// 仕様: SCR-terminal
import { baseName, toTree, type SiteFile } from '../files';
import type { ProjectStatus } from '../project';
import { SETTINGS_FILE } from '../settings';
import { formatPeriod, toMonthIndex, toYearMonth, type Period } from '../year-month';
import { chat } from './claude';
import { closest } from './input';
import { runJoke } from './jokes';
import {
  COMMANDS,
  ENTER_COMMAND,
  row,
  text,
  UP_COMMAND,
  upLines,
  welcome,
  type CommandContext,
  type Result,
  type TerminalData,
} from './lines';
import { SCRIPT_FOLDER, scriptCommand, scriptOf } from './scripts';

/** 打った道筋を、一覧と同じ書き方にそろえる */
function normalize(file: string): string {
  return file
    .replace(/^(\.\/|~\/|\/)+/, '')
    .replace(/\/+$/, '')
    .trim();
}

const isFolder = (data: TerminalData, name: string) =>
  data.files.some(({ file }) => file.startsWith(`${name}/`));

/** 番号（1から）か ID で1件を選ぶ。数字だけの ID があれば、番号より ID を先に見る */
function pick<T extends { id: string }>(items: readonly T[], key: string): T | undefined {
  return (
    items.find(({ id }) => id === key) ?? (/^\d+$/.test(key) ? items[Number(key) - 1] : undefined)
  );
}

function works({ data }: CommandContext, key?: string): Result {
  if (key) {
    const work = pick(data.works, key);
    if (work) return { lines: [], open: `works/${work.id}.md` };
    return {
      lines: [
        text(`works: ${key}: そんな業務経歴はありません`, 'error'),
        row('works', '一覧を出す', 'works'),
      ],
    };
  }
  return {
    lines: [
      text(`業務経歴 ${data.works.length}件。押すと開きます`, 'muted'),
      ...data.works.map((work, i) =>
        row(String(i + 1), work.title, `works ${work.id}`, {
          note: `${formatPeriod(work.period)} / ${work.role}`,
          narrow: true,
        }),
      ),
    ],
  };
}

/** `docker ps` の STATUS の書き方で、個人開発の状態を出す */
export function projectStatus(
  project: { status?: ProjectStatus; period?: Period },
  now: Date,
): string {
  if (project.status === 'archived') return 'Exited (0)';
  const paused = project.status === 'paused' ? ' (Paused)' : '';
  if (!project.period) return project.status ? `Up${paused}` : '-';
  const last = project.period.end ?? toYearMonth(now);
  const months = toMonthIndex(last) - toMonthIndex(project.period.start) + 1;
  const length =
    months < 12
      ? `${months} month${months === 1 ? '' : 's'}`
      : `${Math.floor(months / 12)} year${months < 24 ? '' : 's'}`;
  return `Up ${length}${paused}`;
}

function projects({ data, now }: CommandContext, key?: string): Result {
  if (key) {
    const project = pick(data.projects, key);
    if (project) return { lines: [], open: `projects/${project.id}.md` };
    return {
      lines: [
        text(`projects: ${key}: そんな個人開発はありません`, 'error'),
        row('projects', '一覧を出す', 'projects'),
      ],
    };
  }
  return {
    lines: [
      { kind: 'header', label: 'STATUS', text: 'NAME', note: 'STACK' },
      ...data.projects.map((project) =>
        row(projectStatus(project, now), project.name, `projects ${project.id}`, {
          note: project.stack.join(', '),
        }),
      ),
    ],
  };
}

function ls({ data }: CommandContext, args: readonly string[]): Result {
  const all = args.some((arg) => /^-\w*a/.test(arg));
  const target = normalize(args.find((arg) => !arg.startsWith('-')) ?? '').replace(/^\.$/, '');
  const fileRow = (item: SiteFile) => {
    const script = scriptOf(item.file);
    if (script) return row('exec', `${script.name}*`, scriptCommand(script.name));
    return row('file', baseName(item.file), `code ${item.file}`, { note: item.label });
  };

  if (target) {
    const folder = toTree(data.files).find(
      (node) => node.type === 'folder' && node.name === target,
    );
    if (folder?.type === 'folder') return { lines: folder.children.map(fileRow) };
    const file = data.files.find((item) => item.file === target);
    if (file) return { lines: [fileRow(file)] };
    return { lines: [text(`ls: ${target}: No such file or directory`, 'error')] };
  }
  return {
    lines: [
      ...toTree(data.files).flatMap((node) => {
        if (node.type === 'folder') {
          return [row('dir', `${node.name}/`, `ls ${node.name}`, { note: '中を見る' })];
        }
        // `.` で始まるファイルは、本物の ls と同じで -a を付けたときだけ出す
        return node.item.file.startsWith('.') && !all ? [] : [fileRow(node.item)];
      }),
      ...(all ? [row('file', '.nda', 'cat .nda')] : []),
    ],
  };
}

function code({ data }: CommandContext, arg?: string): Result {
  if (!arg) {
    return {
      lines: [text('code: ファイルの名前を付けてください', 'error'), row('ls', '一覧を出す', 'ls')],
    };
  }
  const name = normalize(arg);
  const file = isFolder(data, name) ? `${name}/README.md` : name || 'README.md';
  if (data.files.some((item) => item.file === file)) return { lines: [], open: file };
  return {
    lines: [
      text(`code: ${arg}: No such file or directory`, 'error'),
      row('ls', '一覧を出す', name === SCRIPT_FOLDER ? `ls ${name}` : 'ls'),
    ],
  };
}

function osRelease({ data: { build } }: CommandContext): Result {
  const source = [
    'NAME="silmo"',
    `VERSION="${build.version}"`,
    `PRETTY_NAME="silmo.jp ${build.version} (${build.framework})"`,
    `BUILD_ID="${build.commit}"`,
    `VARIANT="${build.branch}"`,
    `DEPLOYED_AT="${formatDateTime(build.deployedAt)}"`,
    'HOME_URL="https://silmo.jp"',
  ].join('\n');
  return { lines: [{ kind: 'source', source, language: 'text' }] };
}

function cat(context: CommandContext, arg?: string): Result {
  if (!arg) return runJoke('cat', [], context) ?? { lines: [] };
  if (arg === '/etc/os-release') return osRelease(context);
  const name = normalize(arg);
  if (name === '.nda') return runJoke('cat', [name], context) ?? { lines: [] };
  if (isFolder(context.data, name)) {
    return {
      lines: [
        text(`cat: ${name}: Is a directory`, 'error'),
        row('ls', `${name}/ の中を見る`, `ls ${name}`),
      ],
    };
  }
  if (context.data.files.some(({ file }) => file === name)) return { lines: [], cat: name };
  return {
    lines: [text(`cat: ${arg}: No such file or directory`, 'error'), row('ls', '一覧を出す', 'ls')],
  };
}

/** 画面に出す日時。日本の時刻でそろえる */
export function formatDateTime(iso: string): string {
  const japan = new Date(new Date(iso).getTime() + 9 * 60 * 60 * 1000);
  return `${japan.toISOString().slice(0, 16).replace('T', ' ')} JST`;
}

/** 最後のデプロイからの時間。`uptime` の書き方にする */
export function formatUptime(deployedAt: string, now: Date): string {
  const minutes = Math.max(
    0,
    Math.floor((now.getTime() - new Date(deployedAt).getTime()) / (60 * 1000)),
  );
  const days = Math.floor(minutes / (24 * 60));
  const clock = `${Math.floor(minutes / 60) % 24}:${String(minutes % 60).padStart(2, '0')}`;
  return `up ${days > 0 ? `${days} day${days === 1 ? '' : 's'}, ` : ''}${clock}`;
}

function showHistory({ history }: CommandContext): Result {
  if (history.length === 0) return { lines: [text('まだ何も打っていません。', 'muted')] };
  return {
    lines: history.map((command, i) => row(String(i + 1), command, command, { narrow: true })),
  };
}

function help(): Result {
  return {
    lines: [
      text('コマンドの一覧。打っても、押しても動きます', 'muted'),
      ...COMMANDS.map((command) =>
        row(command.name, command.summary, 'example' in command ? command.example : command.name),
      ),
      text('git や npm など、普段打つコマンドもだいたい何か返ってきます。', 'muted'),
    ],
  };
}

function notFound(shell: string, name: string, args: readonly string[]): Result {
  const guess = closest(
    name,
    COMMANDS.map((command) => command.name),
  );
  return {
    lines: [
      text(`${shell}: ${name}: not found`, 'error'),
      guess
        ? row('もしかして', [guess, ...args].join(' '), [guess, ...args].join(' '))
        : row('help', 'コマンドの一覧を出す', 'help'),
    ],
  };
}

function runInContainer(context: CommandContext, name: string, args: string[]): Result {
  const { data } = context;
  switch (name) {
    case 'help':
      return help();
    case 'whoami':
      return {
        lines: [text(`${data.profile.handle}: ${data.profile.title}`)],
        open: 'README.md',
      };
    case 'works':
      return works(context, args[0]);
    case 'projects':
      return projects(context, args[0]);
    case 'skills':
      return { lines: [], open: 'skills.yml' };
    case 'learning':
      return { lines: [], open: 'learning.md' };
    case 'contact':
    case 'mail':
      return { lines: [], open: 'CONTACT.md' };
    case 'settings':
      return { lines: [], open: SETTINGS_FILE };
    case 'ls':
      return ls(context, args);
    case 'code':
      return code(context, args[0]);
    case 'cat':
      return cat(context, args[0]);
    case 'uname': {
      const { build } = data;
      if (args[0] !== '-a') return { lines: [text('silmo')] };
      return {
        lines: [
          text(
            `silmo silmo.jp ${build.version} #${build.commit} ${formatDateTime(build.deployedAt)} ${build.framework}`,
          ),
        ],
      };
    }
    case 'uptime':
      return {
        lines: [
          text(formatUptime(data.build.deployedAt, context.now)),
          text('最後のデプロイからの時間です。', 'muted'),
        ],
      };
    case 'exit':
      return {
        lines: [text('コンテナから出ました。コンテナは動いたままです。', 'muted')],
        shell: { place: 'host' },
      };
    default:
      return runJoke(name, args, context) ?? notFound('sh', name, args);
  }
}

function runOnHost(context: CommandContext, name: string, args: string[]): Result {
  const { shell, data } = context;
  const command = [name, ...args].join(' ');
  if (/^docker compose exec( silmo( (sh|bash))?)?$/.test(command)) {
    if (shell.up) {
      return {
        lines: welcome({ years: data.years, motd: context.motd }),
        shell: { place: 'container' },
      };
    }
    return {
      lines: [text('service "silmo" is not running', 'error'), row('先に', UP_COMMAND, UP_COMMAND)],
    };
  }
  if (/^docker compose up( -d)?$/.test(command)) {
    return {
      lines: shell.up ? [text(' ✔ Container silmo         Running', 'ok')] : upLines(),
      shell: { up: true },
    };
  }
  if (command === 'docker compose down') {
    if (!shell.up) return { lines: [text('もう止まっています。', 'muted')] };
    return {
      lines: [
        text('[+] Running 2/2', 'muted'),
        text(' ✔ Container silmo         Removed', 'ok'),
        text(' ✔ Network silmo_default   Removed', 'ok'),
        text('経歴のボリュームは残してあります。消えません。', 'muted'),
      ],
      shell: { up: false },
    };
  }
  if (/^docker (compose )?ps$/.test(command)) {
    return {
      lines: [
        text('NAME    IMAGE          STATUS'),
        ...(shell.up
          ? [text(`silmo   silmo:${data.build.version}    Up ${data.years} years`)]
          : []),
      ],
    };
  }
  if (name === 'exit') {
    return {
      lines: [text('これより外はありません。', 'muted'), row('戻る', ENTER_COMMAND, ENTER_COMMAND)],
    };
  }
  return {
    lines: [
      text(`zsh: command not found: ${name}`, 'error'),
      ...(name === 'silmo' ? [text('silmoはコンテナの中にいます。', 'muted')] : []),
      ...(COMMANDS.some((item) => item.name === name)
        ? [text(`${name} はコンテナの中にあります。`, 'muted')]
        : []),
      shell.up
        ? row('中に入る', ENTER_COMMAND, ENTER_COMMAND)
        : row('先に', UP_COMMAND, UP_COMMAND),
    ],
  };
}

/** コマンド1つの返事を決める。画面を動かすところ（開く、消すなど）は、呼んだ側がする */
export function runCommand(input: string, context: CommandContext): Result {
  if (context.shell.place === 'claude') return chat(input, context);
  const [name, ...args] = input.trim().split(/\s+/);
  if (!name) return { lines: [] };
  if (name === 'clear') return { lines: [], clear: true };
  if (name === 'history') return showHistory(context);
  return context.shell.place === 'container'
    ? runInContainer(context, name, args)
    : runOnHost(context, name, args);
}
