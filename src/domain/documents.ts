// 仕様: SCR-common, SCR-readme, SCR-works, SCR-work, SCR-projects, SCR-project, SCR-skills, SCR-learning
// 設計: ARC-layers
import { changeLines, type Release } from "./changelog";
import {
  countMonths,
  formatYears,
  groupSkillsWithUsage,
  type SkillUsage,
} from "./experience";
import { FILES, projectFile, workFile } from "./files";
import {
  AVATAR,
  countFreelanceYears,
  groupSkills,
  hasLearning,
  type LearningItem,
  type Profile,
  type Skill,
  sortLearning,
} from "./profile";
import type { Project } from "./project";
import { WORKSPACE } from "./site";
import { STACK_KINDS, STORY_PARTS, type Work } from "./work";
import { field, scalar } from "./yaml";
import { formatPeriod, type Period, type YearMonth } from "./year-month";

/** 業務経歴か個人開発の一覧が1件もないことを伝える文 */
export const EMPTY_NOTE = "まだ登録がありません。";

/** 一覧の、見出しの下の1行 */
const WORKS_INTRO = "業務経歴。新しい順に並べています。";
const PROJECTS_INTRO = "個人開発。新しい順に並べています。";
/** 学習の記録の、見出しの下の文。短くすると、メモの短い記録しかないときに、あとから出るターミナルの行がいちばん大きい中身になり、表示が遅く測られる */
export const LEARNING_INTRO =
  "本や勉強会などで学んだことの記録です。新しい順に並べています。";

/** 段落や見出しを、空の行で区切ってつなぐ。中身のないものは、区切りごと出さない */
function join(blocks: readonly (string | readonly string[] | undefined)[]) {
  const texts = blocks
    .map((block) => (typeof block === "string" ? block : block?.join("\n")))
    .filter(Boolean);
  return `${texts.join("\n\n")}\n`;
}

/** 箇条書きの1行。改行のある文は、字下げして同じ項目の続きにする */
const bullet = (text: string) => `- ${text.replaceAll("\n", "\n  ")}`;

const periodField = ({ start, end }: Period) =>
  `period: { start: ${start}${end ? `, end: ${end}` : ""} }`;

export function workSource(work: Work): string {
  const story = STORY_PARTS.flatMap((part) =>
    work.story[part] ? [bullet(`${part}: ${work.story[part]}`)] : [],
  );
  return join([
    [
      "---",
      ...field("id", work.id),
      periodField(work.period),
      ...field("client", work.client),
      ...field("industry", work.industry),
      ...field("contract", work.contract),
      ...field("role", work.role),
      ...field("phases", work.phases),
      ...field("team_size", work.teamSize),
      "stack:",
      ...STACK_KINDS.flatMap((kind) => field(`  ${kind}`, work.stack[kind])),
      "---",
    ],
    `# ${work.title}`,
    work.summary,
    ...(story.length > 0 ? ["## story", story] : []),
    work.aside && `> ${work.aside}`,
  ]);
}

const workRow = ({ id, title, period, role }: Work) =>
  `- [${title}](${workFile(id)}) ${formatPeriod(period)} / ${role}`;

export function worksSource(works: readonly Work[]): string {
  return join([
    "# works",
    works.length > 0 ? [WORKS_INTRO, "", ...works.map(workRow)] : EMPTY_NOTE,
  ]);
}

export function projectSource(project: Project): string {
  return join([
    [
      "---",
      ...field("id", project.id),
      ...field("status", project.status),
      periodField(project.period),
      ...field("purpose", project.purpose),
      ...field("stack", project.stack),
      ...field("repo", project.links.repo),
      ...field("site", project.links.site),
      "---",
    ],
    `# ${project.name}`,
    project.summary,
    ...(project.why ? ["## why", project.why] : []),
  ]);
}

const projectRow = ({ id, name, status, stack }: Project) =>
  `- [${name}](${projectFile(id)}) ${status} / ${stack.join(", ")}`;

export function projectsSource(projects: readonly Project[]): string {
  return join([
    "# projects",
    projects.length > 0
      ? [PROJECTS_INTRO, "", ...projects.map(projectRow)]
      : EMPTY_NOTE,
  ]);
}

const skillLines = (skill: Skill & SkillUsage) => [
  `  - name: ${scalar(skill.name)}`,
  `    level: ${skill.level}`,
  ...field("    experience", skill.experience),
  // 年月は引用符がなくても文字として読まれるので、囲まない
  ...(skill.lastUsed ? [`    last_used: ${skill.lastUsed}`] : []),
  ...field("    comment", skill.comment),
];

export function skillsSource(
  skills: readonly Skill[],
  works: readonly Work[],
  now: YearMonth,
): string {
  return join([
    [
      "# experience と last_used は、works/ の期間から数えています",
      ...groupSkillsWithUsage(skills, works, now).flatMap((group) => [
        `${group.category}:`,
        ...group.skills.flatMap(skillLines),
      ]),
    ],
  ]);
}

/** 学習の記録のソース。1件もなければページごと出さないので、ここには来ない */
export function learningSource(items: readonly LearningItem[]): string {
  return join([
    "# learning",
    LEARNING_INTRO,
    ...sortLearning(items).flatMap((item) => [
      `## ${item.date} ${item.topic}`,
      [
        bullet(`種類: ${item.kind}`),
        ...(item.note ? [bullet(`メモ: ${item.note}`)] : []),
        ...(item.link ? [bullet(`[リンク](${item.link})`)] : []),
      ],
    ]),
  ]);
}

/** 自己紹介の「使っている技術」に出す、いちばん低い段階 */
const README_LEVEL = 4;
/** 自己紹介に出す、新しい業務経歴の数 */
const RECENT_WORKS = 3;

/** 自己紹介の「このサイトの歩き方」 */
const siteGuide = (profile: Profile) => [
  { file: FILES.works, note: "業務経歴" },
  { file: FILES.projects, note: "個人開発" },
  { file: FILES.skills, note: "スキルと経験年数" },
  ...(hasLearning(profile)
    ? [{ file: FILES.learning, note: "学習の記録" }]
    : []),
];

/** 自己紹介のうち、ほかのデータから選んだり数えたりするもの。画面とソースの両方を、ここから作る */
export function readmeContent(
  profile: Profile,
  works: readonly Work[],
  now: YearMonth,
) {
  const months = countMonths(
    works.map(({ period }) => period),
    now,
  );
  const freelanceYears = countFreelanceYears(profile, now);
  return {
    facts: [
      ...(works.length > 0
        ? [{ label: "開発経験", value: formatYears(months) }]
        : []),
      { label: "フリーランス", value: `${freelanceYears}年` },
      { label: "拠点", value: profile.location },
    ],
    skills: groupSkills(
      profile.skills.filter(({ level }) => level >= README_LEVEL),
    ),
    recentWorks: works.slice(0, RECENT_WORKS),
    guide: siteGuide(profile),
  };
}

/** 自己紹介の見出しとリンクの言葉 */
export const README_LABELS = {
  contact: "お問い合わせ",
  skills: "使っている技術",
  works: "最近の仕事",
  allWorks: "業務経歴を全部見る",
  hobbies: "趣味",
  guide: "このサイトの歩き方",
  changelog: "CHANGELOG",
} as const;

export const README_HINT =
  "ファイルを開くと、読みやすい「プレビュー」と、生の「ソース」を切り替えられます。下のターミナルでも同じことができます。";

/**
 * 自己紹介のソース。並びは SCR-readme の「出すもの」の順
 * @param works 並べ終えた業務経歴
 */
export function readmeSource(
  profile: Profile,
  works: readonly Work[],
  releases: readonly Release[],
  now: YearMonth,
): string {
  const { facts, skills, recentWorks, guide } = readmeContent(
    profile,
    works,
    now,
  );
  return join([
    `# ${WORKSPACE}`,
    `![${profile.fullName}](${AVATAR})`,
    `**${profile.fullName}（${profile.handle}）** / ${profile.title}`,
    [
      ...profile.links.map(({ label, url }) => `- ${label}: [${url}](${url})`),
      `- [${README_LABELS.contact}](${FILES.contact})`,
    ],
    profile.bio,
    profile.aside,
    facts.map(({ label, value }) => `- ${label}: ${value}`),
    ...(skills.length > 0
      ? [
          `## ${README_LABELS.skills}`,
          skills.map(
            (group) =>
              `- ${group.category}: ${group.skills.map(({ name }) => name).join(", ")}`,
          ),
          `段階と経験年数は [${FILES.skills}](${FILES.skills}) にあります。`,
        ]
      : []),
    ...(recentWorks.length > 0
      ? [
          `## ${README_LABELS.works}`,
          recentWorks.map(workRow),
          `[${README_LABELS.allWorks}](${FILES.works})`,
        ]
      : []),
    ...(profile.hobbies.length > 0
      ? [
          `## ${README_LABELS.hobbies}`,
          profile.hobbies.map(({ name, note }) =>
            bullet(`**${name}**: ${note}`),
          ),
        ]
      : []),
    `## ${README_LABELS.guide}`,
    guide.map(({ file, note }) => `- [${file}](${file}): ${note}`),
    README_HINT,
    `## ${README_LABELS.changelog}`,
    ...releases.flatMap((release) => [
      `### v${release.version}（${release.date}）`,
      changeLines(release),
    ]),
  ]);
}
