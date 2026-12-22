// 仕様: SCR-play
import {
  row,
  text,
  type CommandContext,
  type OutputLine,
  type Result,
  type TerminalData,
} from './lines';

/** `???` のボタンが打つコマンド */
export const JOKE_COMMANDS = [
  'git status',
  'git blame',
  'git push --force',
  'npm install',
  'npm outdated',
  'ping silmo',
  'vim',
  'docker ps',
  'sl',
  'cat',
  'cat .nda',
  'sudo rm -rf /',
  'cd ..',
  'make coffee',
  'top',
  'curl silmo.jp',
] as const;

const muted = (value: string) => text(value, 'muted');
const error = (value: string) => text(value, 'error');
const ok = (value: string) => text(value, 'ok');

const CAT = [' /\\_/\\', '( o.o )  きなこ', ' > ^ <   にゃ'].join('\n');

function git([sub = '', ...rest]: string[], { freelanceYears }: TerminalData): OutputLine[] {
  switch (sub) {
    case 'status':
      return [
        text('On branch freelance'),
        text(`Your branch is ahead of 'origin/kaisha' by ${freelanceYears} years.`),
        muted('  (use "git push" to publish your career)'),
        ok('nothing to commit, working tree clean'),
      ];
    case 'log':
    case 'branch':
    case 'checkout':
    case 'switch':
      // 更新履歴とブランチ遊びは「遊び」のまとまりで作る（docs/roadmap.md の7）
      return [muted(`git ${sub} は、このあと作ります。`)];
    case 'blame':
      return [
        text('^a1c9e2f (SilMo 2008-04-01) すべての行'),
        muted('書いたのは全部 SilMo です。責任も取ります。'),
      ];
    case 'push':
      if (rest.some((arg) => arg === '-f' || arg.startsWith('--force'))) {
        return [
          error('! [rejected] main -> main (force push は禁止されています)'),
          muted('力ずくはやめて、話し合いで解決しましょう。'),
        ];
      }
      return [text('Everything up-to-date'), muted('経歴は最新です。')];
    case 'pull':
      return [text('Already up to date.')];
    case 'commit':
      return [
        text('On branch freelance'),
        ok('nothing to commit, working tree clean'),
        muted('今日の分はもう働きました。'),
      ];
    default:
      return [
        error(`git: '${sub}' is not a git command. See 'git --help'.`),
        muted('使えるのは status / blame / push / pull / commit あたりです。'),
      ];
  }
}

function npm(name: string, [sub = '', ...rest]: string[], data: TerminalData): OutputLine[] {
  const { years, build } = data;
  switch (sub) {
    case 'install':
    case 'i':
    case 'add':
      return [
        muted(`fetching silmo@${years}.0.0 ...`),
        text(`added ${years} years of experience in 0.4s`),
        ok('found 0 vulnerabilities（自己申告）'),
      ];
    case 'audit':
      return [ok('found 0 vulnerabilities'), muted('たまに締め切りに追われますが、仕様です。')];
    case 'outdated':
      return [
        text('Package   Current    Wanted   Latest'),
        text('jQuery    現役       現役     まだ現役'),
        muted('更新は計画的に。'),
      ];
    case 'run':
    case 'start':
      return [
        text(`> silmo@${build.version} ${sub === 'start' ? 'start' : (rest[0] ?? 'dev')}`),
        text(`▲ ${build.framework}`),
        ok('✓ Ready. いま見ているこの画面です。'),
      ];
    default:
      return [error(`${name} error Unknown command: "${sub}"`)];
  }
}

function sudo(args: readonly string[]): Result {
  const command = args.join(' ');
  if (command === 'hire silmo') {
    return { lines: [ok('Permission granted.')], open: 'CONTACT.md' };
  }
  if (command === 'make me a sandwich') {
    return { lines: [text('okay. ……と言いたいところですが、料理は好きなので自分で作ります。')] };
  }
  return {
    lines: [error('silmo は sudoers ファイルに入っていません。この件は報告されます。')],
  };
}

function cd([to]: string[]): Result {
  if (!to || to === '~') return { lines: [muted('~（横浜）に戻りました。')] };
  if (to === '/' || to.startsWith('..')) {
    return { lines: [error('cd: これより上の階層には行けません。')] };
  }
  return {
    lines: [
      muted('歩かなくても大丈夫です。中身は ls で見られます。'),
      row('ls', `${to} を見る`, `ls ${to}`),
    ],
  };
}

/** 普段打つコマンドへの返し。知らないコマンドなら `null` */
export function runJoke(name: string, args: string[], context: CommandContext): Result | null {
  const { data, now, motd } = context;
  const lines = (...items: OutputLine[]): Result => ({ lines: items });
  switch (name) {
    case 'git':
      return { lines: git(args, data) };
    case 'npm':
    case 'pnpm':
    case 'yarn':
      return { lines: npm(name, args, data) };
    case 'vim':
    case 'vi':
    case 'nano':
    case 'emacs':
      return lines(
        text('-- INSERT --'),
        muted('……と見せかけて、開いていません。'),
        muted('ちなみに終わるときは :q です。迷子になる人が多いので念のため。'),
      );
    case ':q':
    case ':q!':
    case ':wq':
      return lines(ok('お疲れさまでした。ちゃんと抜けられましたね。'));
    case 'ping':
      return lines(
        text(`PING ${args[0] ?? 'silmo'} (yokohama): 56 data bytes`),
        text('64 bytes from yokohama: time=当日〜翌営業日'),
        row('contact', '返事はフォームからがいちばん確実です', 'contact'),
      );
    case 'curl':
    case 'wget':
      return lines(
        text('<!doctype html><title>SilMo</title>'),
        muted('……いま見ているこの画面です。'),
      );
    case 'docker':
      return lines(
        error('sh: docker: not found'),
        row('exit', 'ここはコンテナの中です。docker を使うなら外へ', 'exit'),
      );
    case 'sudo':
      return sudo(args);
    case 'rm':
      return lines(error(`rm: ${data.years}年分の経歴は消せません: Permission denied`));
    case 'sl':
      return lines({ kind: 'train' }, muted('ls の打ち間違いには、機関車が走ります。'));
    case 'make':
      return lines(
        error(`make: *** No rule to make target '${args[0] ?? 'all'}'.  Stop.`),
        muted(
          args[0] === 'coffee'
            ? "418 I'm a teapot. コーヒーは自分で淹れてください。"
            : '作るのは Web です。',
        ),
      );
    case 'cat':
      return args[0] === '.nda'
        ? lines(
            error('cat: .nda: Permission denied'),
            muted('守秘義務があるので、ここから先は見せられません。'),
          )
        : lines(text(CAT), muted('ファイルの名前がないので、猫が出てきました。'));
    case 'cd':
      return cd(args);
    case 'pwd':
      return lines(text('/home/silmo/yokohama'));
    case 'echo':
      return lines(text(args.join(' ')));
    case 'date':
      return lines(text(now.toString()), muted(`Web の仕事を始めて${data.years}年目です。`));
    case 'fortune':
      return lines(ok(motd));
    case 'silmo':
      return lines(
        muted('silmo はこのコンテナそのものです。'),
        row('help', 'コマンドの一覧を出す', 'help'),
      );
    case 'top':
      return lines(
        text('  PID COMMAND     %CPU'),
        text('    1 締め切り    98.0'),
        text('    2 コーヒー     1.5'),
        text('    3 余裕         0.5'),
      );
    case 'kill':
    case 'killall':
      return lines(
        error('kill: (silmo) - Operation not permitted'),
        muted('止めたいときは exit で。'),
      );
    case 'man':
      return lines(
        text('SILMO(1)', 'strong'),
        text(`NAME      silmo - ${data.profile.title}`),
        text('SYNOPSIS  silmo [--next] [--nuxt] [--lead] problem'),
        row('SEE ALSO', 'help', 'help'),
      );
    default:
      return null;
  }
}
