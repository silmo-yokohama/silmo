// 仕様: OVW-quality
import type { Profile } from './profile';
import type { Project } from './project';
import { LOGO } from './terminal/lines';
import { markSample, STACK_KINDS, type Work } from './work';
import { formatPeriod } from './year-month';

/** 共有したときの画像に描く中身。エディタで `file` を開いた画面に見せる */
export type ShareCard = {
  file: string;
  heading: string;
  /** 見出しの代わりに描く、文字の絵 */
  art?: string;
  /** 見出しの下に並べる行。名前と中身 */
  facts: [name: string, value: string][];
};

/** 1行に並べる技術の数。これより多いと、画像でも説明でも読み切れない */
const STACK_MAX = 5;

const stackNames = (work: Work) => STACK_KINDS.flatMap((kind) => work.stack[kind] ?? []);

const stackText = (names: readonly string[]) => names.slice(0, STACK_MAX).join('、');

/** 絵文字を外す。入っていると、画像を描く道具が知らないサイトへ絵を取りに行くため */
const EMOJI =
  /\p{Extended_Pictographic}|\p{Emoji_Modifier}|\p{Regional_Indicator}|[\uFE0F\u200D\u20E3\u{E0020}-\u{E007F}]/gu;
const plain = (value: string) => value.replace(EMOJI, '');

/** 中身のある行だけにする */
const facts = (rows: [string, string | undefined][]): [string, string][] =>
  rows.flatMap(([name, value]) => (value ? [[name, plain(value)]] : []));

export function profileCard(profile: Profile): ShareCard {
  return {
    file: 'README.md',
    heading: profile.handle,
    art: LOGO,
    facts: [
      ['name', profile.fullName],
      ['title', profile.title],
    ],
  };
}

export function workCard(work: Work): ShareCard {
  return {
    file: `works/${work.id}.md`,
    heading: plain(markSample(work.title, work.origin)),
    facts: facts([
      ['period', formatPeriod(work.period)],
      ['role', work.role],
      ['stack', stackText(stackNames(work))],
    ]),
  };
}

export function projectCard(project: Project): ShareCard {
  return {
    file: `projects/${project.id}.md`,
    heading: plain(markSample(project.name, project.origin)),
    facts: facts([
      ['period', project.period && formatPeriod(project.period)],
      ['purpose', project.purpose],
      ['stack', stackText(project.stack)],
    ]),
  };
}

const sentence = (label: string, value: string) => (value ? `${label}は${value}。` : '');

/** 検索の結果に出す説明。要約がなければ、役割と技術で代える */
export function workDescription(work: Work): string {
  return (
    work.summary ??
    `${work.title}の業務経歴。${sentence('役割', work.role)}${sentence('使った技術', stackText(stackNames(work)))}`
  );
}

export function projectDescription(project: Project): string {
  return (
    project.summary ??
    `個人開発の${project.name}。${sentence('使った技術', stackText(project.stack))}`
  );
}
