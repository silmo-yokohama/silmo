// 仕様: 全体
import { Chips } from "./Chips";

type Props = {
  rows: readonly { label: string; names: readonly string[] }[];
};

/** 見出しと札の並びを、1行ずつの表にする。札のない行は出さない */
export function ChipTable({ rows }: Props) {
  return (
    <dl className="chip-table">
      {rows
        .filter(({ names }) => names.length > 0)
        .map(({ label, names }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              <Chips names={names} />
            </dd>
          </div>
        ))}
    </dl>
  );
}
