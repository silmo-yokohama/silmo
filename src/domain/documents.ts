// 仕様: SCR-common, SCR-readme, SCR-works, SCR-work, SCR-projects, SCR-project, SCR-skills, SCR-learning
import { groupByDate, type Change } from './changelog';
import {
  countMonths,
  countSkillUsage,
  formatLastUsed,
  formatYears,
  type SkillUsage,
} from './experience';
import type { LearningItem, Profile, Skill } from './profile';
import type { Project } from './project';
import { countableWorks, STACK_KINDS, withoutSamples, type Work } from './work';
import { field, scalar } from './yaml';
import { formatPeriod, type YearMonth } from './year-month';

const join = (lines: readonly string[]) => `${lines.join('\n')}\n`;

/** 中身があるときだけ、前に空行を入れて足す */
const block = (...lines: (string | undefined)[]) =>
  lines.some((line) => line === undefined) ? [] : ['', ...(lines as string[])];

export function workSource(work: Work): string {
  const { story = {} } = work;
  const { start, end } = work.period;
  const storyLines = (['problem', 'action', 'result'] as const).flatMap((key) =>
    story[key] ? [`- ${key}: ${story[key]}`] : [],
  );
  return join([
    '---',
    `id: ${scalar(work.id)}`,
    `period: { start: ${start}${end ? `, end: ${end}` : ''} }`,
    ...field('client', work.client),
    ...field('industry', work.industry),
    ...field('contract', work.contract),
    ...field('role', work.role),
    ...field('phases', work.phases),
    ...field('team_size', work.teamSize),
    'stack:',
    ...STACK_KINDS.flatMap((kind) => field(`  ${kind}`, work.stack[kind])),
    '---',
    '',
    `# ${work.title}`,
    ...block(work.summary),
    ...(storyLines.length > 0 ? ['', '## story', '', ...storyLines] : []),
    ...(work.aside ? ['', `> ${work.aside}`] : []),
  ]);
}

export function worksSource(works: readonly Work[]): string {
  return join([
    '# works',
    '',
    '業務経歴。新しい順に並べています。',
    '',
    ...works.map(
      (work) =>
        `- [${work.title}](works/${work.id}.md) ${formatPeriod(work.period)} / ${work.role}`,
    ),
  ]);
}

export function projectSource(project: Project): string {
  return join([
    '---',
    `id: ${scalar(project.id)}`,
    ...field('status', project.status),
    ...(project.period
      ? [
          `period: { start: ${project.period.start}${project.period.end ? `, end: ${project.period.end}` : ''} }`,
        ]
      : []),
    ...field('purpose', project.purpose),
    ...field('stack', project.stack),
    ...field('repo', project.links.repo),
    ...field('site', project.links.site),
    '---',
    '',
    `# ${project.name}`,
    ...block(project.summary),
    ...(project.why ? ['', '## why', '', project.why] : []),
  ]);
}

export function projectsSource(projects: readonly Project[]): string {
  return join([
    '# projects',
    '',
    '個人開発。',
    '',
    ...projects.map((project) =>
      [
        `- [${project.name}](projects/${project.id}.md)`,
        [project.status, project.stack.join(', ')].filter(Boolean).join(' / '),
      ].join(' '),
    ),
  ]);
}

export type SkillRow = Skill & SkillUsage;

/** スキルに、業務経歴から数えた経験を足す */
export function toSkillRows(
  skills: readonly Skill[],
  works: readonly Work[],
  now: YearMonth,
): SkillRow[] {
  const counted = countableWorks(works);
  return skills.map((skill) => ({ ...skill, ...countSkillUsage(counted, skill.name, now) }));
}

/** 分類ごとにまとめる。並びは、出てきた順 */
export function groupByCategory<T extends { category: string }>(
  rows: readonly T[],
): [string, T[]][] {
  const groups = new Map<string, T[]>();
  for (const row of rows) groups.set(row.category, [...(groups.get(row.category) ?? []), row]);
  return [...groups];
}

export function skillsSource(rows: readonly SkillRow[]): string {
  return join([
    '# experience と last_used は、works/ の期間から数えています',
    ...groupByCategory(rows).flatMap(([category, skills]) => [
      `${scalar(category)}:`,
      ...skills.flatMap((skill) => [
        `  - name: ${scalar(skill.name)}`,
        `    level: ${skill.level}`,
        ...(skill.months > 0 ? [`    experience: ${scalar(formatYears(skill.months))}`] : []),
        ...(skill.lastUsed ? [`    last_used: ${formatLastUsed(skill.lastUsed)}`] : []),
        ...field('    comment', skill.comment),
      ]),
    ]),
  ]);
}

/** 新しい順 */
export function sortLearning(items: readonly LearningItem[]): LearningItem[] {
  return [...items].sort((a, b) => b.date.localeCompare(a.date));
}

export function learningSource(items: readonly LearningItem[]): string {
  return join([
    '# learning',
    '',
    '学んだことの記録。新しい順に並べています。',
    ...sortLearning(items).flatMap((item) => [
      '',
      `## ${item.date} ${item.topic}`,
      '',
      `- 種類: ${item.kind}`,
      ...(item.note ? [`- メモ: ${item.note}`] : []),
      ...(item.link ? [`- [リンク](${item.link})`] : []),
    ]),
  ]);
}

/** README に「得意」として並べるスキルの数。1行に収まる数にした */
const TOP_SKILLS = 5;

/** 業務経歴の全部の期間から数えた、経験の月数 */
export const countCareerMonths = (works: readonly Work[], now: YearMonth) =>
  countMonths(
    countableWorks(works).map((work) => work.period),
    now,
  );

/** 段階の高い順に、得意なスキルの名前 */
export const topSkills = (profile: Profile): string[] =>
  [...profile.skills]
    .sort((a, b) => b.level - a.level)
    .slice(0, TOP_SKILLS)
    .map(({ name }) => name);

/** README に「使っている技術」として出す、段階の下の限り */
const README_LEVEL = 4;
/** README に出す、新しい業務経歴の数 */
const RECENT_WORKS = 3;

/** README に出す中身。プレビューとソースの両方を、ここから作る */
export function readmeContent(
  profile: Profile,
  works: readonly Work[],
  changes: readonly Change[],
  now: YearMonth,
) {
  const months = countCareerMonths(works, now);
  return {
    facts: [
      ...(months > 0 ? [{ label: '開発経験', value: formatYears(months) }] : []),
      {
        label: 'フリーランス',
        value: `${Number(now.slice(0, 4)) - profile.freelanceSince}年`,
      },
      { label: '拠点', value: profile.location },
    ],
    skills: groupByCategory(profile.skills.filter(({ level }) => level >= README_LEVEL)),
    works: withoutSamples(works).slice(0, RECENT_WORKS),
    changes: groupByDate(changes),
  };
}

export function readmeSource(
  profile: Profile,
  works: readonly Work[],
  changes: readonly Change[],
  now: YearMonth,
): string {
  const content = readmeContent(profile, works, changes, now);
  return join([
    '# silmo',
    '',
    `![${profile.fullName}](${profile.avatar})`,
    '',
    `**${profile.fullName}（${profile.handle}）** / ${profile.title}`,
    '',
    profile.bio,
    '',
    profile.aside,
    '',
    ...content.facts.map(({ label, value }) => `- ${label}: ${value}`),
    ...profile.links.map((link) => `- ${link.label}: [${link.url}](${link.url})`),
    '- [お問い合わせ](CONTACT.md)',
    '',
    '## 使っている技術',
    '',
    ...content.skills.map(
      ([category, skills]) => `- ${category}: ${skills.map(({ name }) => name).join(', ')}`,
    ),
    '',
    '段階と経験年数は[skills.yml](skills.yml)にあります。',
    ...(content.works.length > 0
      ? [
          '',
          '## 最近の仕事',
          '',
          ...content.works.map(
            (work) =>
              `- [${work.title}](works/${work.id}.md) ${formatPeriod(work.period)} / ${work.role}`,
          ),
          '',
          '[業務経歴を全部見る](works/README.md)',
        ]
      : []),
    '',
    '## 趣味',
    '',
    ...profile.hobbies.map(({ name, note }) => `- **${name}**: ${note}`),
    '',
    '## このサイトの歩き方',
    '',
    ...README_GUIDE.map(({ file, note }) => `- [${file}](${file}): ${note}`),
    '',
    README_HINT,
    '',
    '## CHANGELOG',
    ...content.changes.flatMap(([date, items]) => [
      '',
      `### ${date}`,
      '',
      ...items.map(({ kind, summary }) => `- ${kind}: ${summary}`),
    ]),
  ]);
}

/** README の「このサイトの歩き方」 */
export const README_GUIDE = [
  { file: 'works/README.md', note: '業務経歴' },
  { file: 'projects/README.md', note: '個人開発' },
  { file: 'skills.yml', note: 'スキルと経験年数' },
  { file: 'learning.md', note: '学習の記録' },
] as const;

export const README_HINT =
  'ファイルを開くと、読みやすい「プレビュー」と、生の「ソース」を切り替えられます。下のターミナルでも同じことができます。';
