// 仕様: SCR-common
import { projectFile, README, workFile } from "./files";
import type { Profile } from "./profile";
import { formatProjectPeriod, type Project } from "./project";
import { LOGO } from "./terminal/lines";
import { stackNames, type Work } from "./work";
import { formatPeriod } from "./year-month";

/** 共有したときの画像の大きさ（px） */
export const SHARE_SIZE = { width: 1200, height: 630 };

/** 共有したときの画像に描く中身。エディタで `file` を開いた画面に見せる */
export type ShareCard = {
  file: string;
  /** 1行目。題の文字か、文字で描いた絵 */
  heading: { kind: "title" | "art"; text: string };
  /** 題の下に並べる行 */
  facts: { name: string; value: string }[];
};

/** 使った技術を描く数 */
const STACK_MAX = 5;

/** 絵文字と、絵文字をつなぐ見えない文字。© ® ™ は、文字として描けるので残す */
const EMOJI =
  /(?![©®™])\p{Extended_Pictographic}|\p{Emoji_Modifier}|\p{Regional_Indicator}|[\uFE0F\u200D\u20E3\u{E0020}-\u{E007F}]/gu;

/** 絵文字を外す。画像を描く道具は、フォントにない絵文字を、ほかのサイトへ取りに行くため */
const withoutEmoji = (value: string) => value.replace(EMOJI, "").trim();

const title = (text: string): ShareCard["heading"] => ({
  kind: "title",
  text: withoutEmoji(text),
});

/** 中身のある行だけにする */
const toFacts = (rows: Record<string, string>): ShareCard["facts"] =>
  Object.entries(rows)
    .map(([name, value]) => ({ name, value: withoutEmoji(value) }))
    .filter(({ value }) => value !== "");

const toStack = (names: readonly string[]) =>
  names.slice(0, STACK_MAX).join("、");

/** 業務経歴と個人開発のほかのページが使う画像 */
export const profileCard = (
  profile: Pick<Profile, "fullName" | "title">,
): ShareCard => ({
  file: README,
  heading: { kind: "art", text: LOGO },
  facts: toFacts({ name: profile.fullName, title: profile.title }),
});

/** 業務経歴1件の画像。社名は入れない */
export const workCard = (work: Work): ShareCard => ({
  file: workFile(work.id),
  heading: title(work.title),
  facts: toFacts({
    period: formatPeriod(work.period),
    role: work.role,
    stack: toStack(stackNames(work)),
  }),
});

/** 個人開発1件の画像 */
export const projectCard = (project: Project): ShareCard => ({
  file: projectFile(project.id),
  heading: title(project.name),
  facts: toFacts({
    period: formatProjectPeriod(project),
    purpose: project.purpose,
    stack: toStack(project.stack),
  }),
});
