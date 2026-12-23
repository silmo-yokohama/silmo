// 仕様: SCR-play
import { toMonthIndex, type Period } from "./year-month";

/** 縦の線。`fromDot` と `toDot` は、点から下だけ、点より上だけを描く */
export type GraphLine = { lane: number; part: "full" | "fromDot" | "toDot" };

/**
 * コミットログの1段。線の列（`lane`）は、0 が main、1 から先が案件のブランチ。
 * `curve` は、main とブランチのあいだをつなぐ線だけの段
 */
export type GraphRow<T> = { lines: GraphLine[] } & (
  | { kind: "commit"; lane: number; work: T; head: boolean }
  | { kind: "curve"; lane: number; direction: "merge" | "branch" }
  | { kind: "root"; lane: 0; since: Period["start"] }
);

/**
 * 業務経歴を、`git log --graph` のような線にする。新しい順。
 * 案件ごとに main からブランチを切り、終わったらマージしたことにする。進行中の案件はマージしない。
 * 時期の重なる案件は、別の列に並べる
 */
export function careerGraph<T extends { id: string; period: Period }>(
  works: readonly T[],
): GraphRow<T>[] {
  if (works.length === 0) return [];
  const spans = works.map((work) => ({
    work,
    start: toMonthIndex(work.period.start),
    // 終わりの月は最後まで働いたものとして、次の月の頭に置く
    end: work.period.end ? toMonthIndex(work.period.end) + 1 : Infinity,
  }));
  type Span = (typeof spans)[number];
  const events = spans
    .flatMap((span) => [
      { at: span.start, isEnd: false, span },
      { at: span.end, isEnd: true, span },
    ])
    // 同じ月なら、始まりを先に見る（前の案件をマージしてから、次のブランチを切ったことになる）。
    // 長い案件ほど内側の列に置くと、線が交わりにくい
    .sort(
      (a, b) =>
        (a.at === b.at ? 0 : b.at - a.at) ||
        Number(a.isEnd) - Number(b.isEnd) ||
        (a.isEnd ? a.span.start - b.span.start : b.span.start - a.span.start),
    );

  const rows: GraphRow<T>[] = [];
  const running = new Map<Span, number>();
  let mainStarted = false;
  const lines = (): GraphLine[] =>
    [...(mainStarted ? [0] : []), ...running.values()].map((lane) => ({
      lane,
      part: "full",
    }));

  for (const { isEnd, span } of events) {
    if (isEnd) {
      const used = new Set(running.values());
      let lane = 1;
      while (used.has(lane)) lane += 1;
      if (span.end !== Infinity) {
        mainStarted = true;
        rows.push({ kind: "curve", lane, direction: "merge", lines: lines() });
      }
      running.set(span, lane);
      continue;
    }
    const lane = running.get(span) ?? 1;
    // いちばん新しい1件だけ、点より上に線を引かない。進行中がほかにもあれば、その線は上まで伸ばす
    const isTip = rows.length === 0;
    rows.push({
      kind: "commit",
      lane,
      work: span.work,
      head:
        span.end === Infinity &&
        !rows.some((row) => row.kind === "commit" && row.head),
      lines: lines().map((line) =>
        isTip && line.lane === lane ? { ...line, part: "fromDot" } : line,
      ),
    });
    running.delete(span);
    rows.push({ kind: "curve", lane, direction: "branch", lines: lines() });
    mainStarted = true;
  }
  const oldest = spans.reduce((a, b) => (b.start < a.start ? b : a));
  rows.push({
    kind: "root",
    lane: 0,
    since: oldest.work.period.start,
    lines: [{ lane: 0, part: "toDot" }],
  });
  return rows;
}

/** 案件のブランチの名前。`works/` のファイル名とそろう */
export const workBranch = (id: string) => `work/${id}`;

/** コミットのように見せる7桁の番号（FNV-1a）。同じ文からは、いつも同じ番号になる */
export function commitHash(value: string): string {
  let hash = 0x811c9dc5;
  for (const byte of new TextEncoder().encode(value)) {
    hash = Math.imul(hash ^ byte, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, "0").slice(0, 7);
}
