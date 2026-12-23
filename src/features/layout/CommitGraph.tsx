// 仕様: SCR-play
import type { CSSProperties } from "react";

import { commitHash, workBranch, type GraphRow } from "@/domain/career-graph";
import { workFile } from "@/domain/files";
import type { WorkItem } from "@/domain/terminal/lines";
import { formatPeriod } from "@/domain/year-month";

/** 線の列の幅と、main とブランチをつなぐ線の高さ（px） */
const LANE_WIDTH = 14;
const CURVE_HEIGHT = 12;

const center = (lane: number) => lane * LANE_WIDTH + LANE_WIDTH / 2;
const laneStyle = (lane: number) =>
  ({ "--lane-x": `${center(lane)}px` }) as CSSProperties;

function Lines({ row, width }: { row: GraphRow<WorkItem>; width: number }) {
  return (
    <span aria-hidden="true" className="graph-lines" style={{ width }}>
      {row.lines.map(({ lane, part }) => (
        <span
          key={lane}
          className="graph-line"
          data-lane={lane}
          data-part={part}
          style={laneStyle(lane)}
        />
      ))}
      {row.kind === "curve" ? (
        <svg
          className="graph-curve"
          data-lane={row.lane}
          width={width}
          height={CURVE_HEIGHT}
        >
          <path
            d={
              row.direction === "merge"
                ? curvePath(0, row.lane)
                : curvePath(row.lane, 0)
            }
          />
        </svg>
      ) : (
        <span
          className="graph-dot"
          data-lane={row.lane}
          style={laneStyle(row.lane)}
        />
      )}
    </span>
  );
}

/** 上の列から下の列へ渡る線 */
function curvePath(from: number, to: number): string {
  const [x1, x2, middle] = [center(from), center(to), CURVE_HEIGHT / 2];
  return `M${x1} 0C${x1} ${middle} ${x2} ${middle} ${x2} ${CURVE_HEIGHT}`;
}

type Props = {
  rows: readonly GraphRow<WorkItem>[];
  onPick: (id: string) => void;
  disabled?: boolean;
};

/** `git log --graph` のような、線つきのコミットログ。押すと、その業務経歴を開く */
export function CommitGraph({ rows, onPick, disabled }: Props) {
  const width = (Math.max(0, ...rows.map(({ lane }) => lane)) + 1) * LANE_WIDTH;
  return (
    <ol className="commit-graph">
      {rows.map((row, i) => {
        const lines = <Lines row={row} width={width} />;
        if (row.kind === "curve") {
          return (
            <li
              key={i}
              aria-hidden="true"
              className="flex"
              style={{ height: CURVE_HEIGHT }}
            >
              {lines}
            </li>
          );
        }
        if (row.kind === "root") {
          return (
            <li key="root" className="flex">
              {lines}
              <span className="commit-text text-muted">
                <span className="commit-hash">{commitHash(row.since)}</span>{" "}
                Initial commit
                <span className="block">{row.since}</span>
              </span>
            </li>
          );
        }
        const { id, title, period, role } = row.work;
        return (
          <li key={id}>
            <button
              type="button"
              className="commit-row"
              title={`${workFile(id)} を開く`}
              aria-disabled={disabled}
              onClick={() => onPick(id)}
            >
              {lines}
              <span className="commit-text">
                <span className="commit-hash">{commitHash(id)}</span>{" "}
                <span className="text-term-ok">
                  ({row.head && "HEAD -> "}
                  {workBranch(id)})
                </span>{" "}
                <span className="commit-title">{title}</span>
                <span className="block text-muted">
                  {formatPeriod(period)} / {role}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
