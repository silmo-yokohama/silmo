// 仕様: SCR-play
import { BUGFIX_BRANCHES, filesOnlyOn } from '../branches';
import { changeHash, changeTitle } from '../changelog';
import { row, text, type CommandContext, type Result, type TerminalData } from './lines';

const muted = (value: string) => text(value, 'muted');
const error = (value: string) => text(value, 'error');
const ok = (value: string) => text(value, 'ok');

/** 打てるブランチの名前。先頭は、ビルドしたときの実際のブランチ（公開中は main） */
export const branchNames = ({ build }: TerminalData) => [
  build.branch,
  ...BUGFIX_BRANCHES.map(({ name }) => name),
];

function log({ changelog }: TerminalData): Result {
  return {
    lines: [
      muted('サイトの更新履歴。押すと、変わったファイルを開きます'),
      ...changelog.map((change) =>
        row(changeHash(change), changeTitle(change), `code ${change.file}`, { note: change.date }),
      ),
    ],
  };
}

function listBranches(data: TerminalData): Result {
  return {
    lines: branchNames(data).map((name) =>
      row(name === data.branch ? '*' : '', name, `git checkout ${name}`, { narrow: true }),
    ),
  };
}

function checkout(data: TerminalData, args: readonly string[]): Result {
  const typed = args.find((arg) => !arg.startsWith('-'));
  if (!typed) return listBranches(data);
  // 本番の外では実際のブランチが main ではないが、main と打っても戻れるようにする
  const name = typed === 'main' ? data.build.branch : typed;
  if (!branchNames(data).includes(name)) {
    return {
      lines: [
        error(`error: pathspec '${typed}' did not match any career.`),
        muted('別の人生には切り替えられません。'),
        row('branch', '切り替えられるブランチを見る', 'git branch'),
      ],
    };
  }
  if (name === data.branch) return { lines: [text(`Already on '${name}'`)] };
  const files = filesOnlyOn(name);
  return {
    lines: [
      text(`Switched to branch '${name}'`),
      ...(files.length > 0
        ? files.map(({ file }) => row('new file', file, `code ${file}`))
        : [muted('バグは見なかったことにしました。')]),
    ],
    branch: name,
  };
}

function status({ branch, freelanceYears }: TerminalData): Result {
  const broken = filesOnlyOn(branch);
  if (broken.length > 0) {
    return {
      lines: [
        text(`On branch ${branch}`),
        text('Changes not staged for commit:'),
        ...broken.map(({ file }) => error(`        modified:   ${file}`)),
        muted('直す気配はありません。'),
      ],
    };
  }
  return {
    lines: [
      text('On branch freelance'),
      text(`Your branch is ahead of 'origin/kaisha' by ${freelanceYears} years.`),
      muted('  (use "git push" to publish your career)'),
      ok('nothing to commit, working tree clean'),
    ],
  };
}

/** `git`。更新履歴とブランチ遊びのほかは、返事だけをする */
export function git([sub = '', ...rest]: string[], { data }: CommandContext): Result {
  switch (sub) {
    case 'log':
      return log(data);
    case 'branch':
      return listBranches(data);
    case 'checkout':
    case 'switch':
      return checkout(data, rest);
    case 'status':
      return status(data);
    case 'blame':
      return {
        lines: [
          text('^a1c9e2f (SilMo 2008-04-01) すべての行'),
          muted('書いたのは全部 SilMo です。責任も取ります。'),
        ],
      };
    case 'push':
      if (rest.some((arg) => arg === '-f' || arg.startsWith('--force'))) {
        return {
          lines: [
            error('! [rejected] main -> main (force push は禁止されています)'),
            muted('力ずくはやめて、話し合いで解決しましょう。'),
          ],
        };
      }
      return { lines: [text('Everything up-to-date'), muted('経歴は最新です。')] };
    case 'pull':
      return { lines: [text('Already up to date.')] };
    case 'commit':
      return {
        lines: [
          text('On branch freelance'),
          ok('nothing to commit, working tree clean'),
          muted('今日の分はもう働きました。'),
        ],
      };
    default:
      return {
        lines: [
          error(`git: '${sub}' is not a git command. See 'git --help'.`),
          muted('使えるのは log / branch / checkout / status / blame / push / commit あたりです。'),
        ],
      };
  }
}
