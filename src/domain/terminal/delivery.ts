// 仕様: SCR-contact
import { FAILURE_TITLES } from "../contact";
import { type OutputLine, text } from "./lines";

/** 送った結果。`trial` は、プレビューで試しただけで残していないもの。`unknown` は、届いたか分からないもの */
export type Outcome = "sent" | "trial" | "failed" | "unknown";

/** 最後まで進まずに終わったか */
const stopped = (outcome: Outcome | null) =>
  outcome === "failed" || outcome === "unknown";

/** 進み具合のバーの幅（文字数）。スマホの幅でも、横の文と1行に収まる長さにした */
const BAR_WIDTH = 16;
/** 結果が出るまでは、ここで止めて待つ（%） */
const WAIT_AT = 95;

/** 送っている間に見せる文。`until` は、その文を出しておく上限（%） */
const STAGES = [
  { until: 25, label: "封筒に入れています" },
  { until: 50, label: "宛名を書いています" },
  { until: 75, label: "切手を貼っています" },
  { until: WAIT_AT, label: "ポストへ走っています" },
];

/** 送るときに打って見せるコマンド */
export const mailCommand = (subject: string) => `mail -s "${subject}" silmo`;

/** 次に見せる進み具合。結果が出るまでは先に進めず、失敗したらそこで止める */
export function advance(
  percent: number,
  step: number,
  outcome: Outcome | null,
): number {
  if (stopped(outcome)) return percent;
  return Math.min(percent + step, outcome ? 100 : WAIT_AT);
}

/** 進み具合の1行。失敗したら、まだ動いて見えないように、していることの文を消す */
export function progressText(percent: number, outcome: Outcome | null): string {
  const filled = Math.floor((percent / 100) * BAR_WIDTH);
  const bar = "#".repeat(filled).padEnd(BAR_WIDTH, "-");
  const stage = STAGES.find(({ until }) => percent < until)?.label;
  const waiting =
    outcome === null && percent === WAIT_AT ? "返事を待っています" : undefined;
  const label = stopped(outcome) ? undefined : (stage ?? waiting);
  return `[${bar}] ${String(percent).padStart(3)}%${label ? ` ${label}` : ""}`;
}

/** 終わったときの1行。断った理由はフォームの側に任せ、ここには書かない */
export const OUTCOME_LINES: Record<Outcome, OutputLine> = {
  sent: text("✔ 送信しました", "ok"),
  trial: text(
    "✔ 送信の試しが済みました。プレビューなので、どこにも届いていません",
    "muted",
  ),
  failed: text(FAILURE_TITLES.failed, "error"),
  unknown: text(FAILURE_TITLES.unknown, "error"),
};
