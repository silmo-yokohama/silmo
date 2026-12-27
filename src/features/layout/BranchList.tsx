// 仕様: SCR-play
import { Icon } from "@/components/ui/Icon";
import { workFile } from "@/domain/files";
import { branchNames, careerLog } from "@/domain/terminal/git";
import type { TerminalData } from "@/domain/terminal/lines";

import { CommitGraph } from "./CommitGraph";

type Props = {
  data: TerminalData;
  onSwitch: (branch: string) => void;
  onOpen: (file: string) => void;
};

/** ブランチの一覧と、経歴のログ。左の列と、ステータスバーから開く一覧に出す */
export function BranchList({ data, onSwitch, onOpen }: Props) {
  return (
    <>
      <ul>
        {branchNames(data).map((name) => (
          <li key={name}>
            <button
              type="button"
              className="branch-row"
              aria-current={name === data.branch ? "true" : undefined}
              onClick={() => onSwitch(name)}
            >
              <Icon name="branch" size={12} className="branch-sub" />
              <span className="branch-name">
                {name}
                {name === data.branch && (
                  <span className="branch-sub">いまここ</span>
                )}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <h2 className="branch-heading">経歴</h2>
      <div className="branch-log">
        <CommitGraph
          rows={careerLog(data)}
          onPick={(id) => onOpen(workFile(id))}
        />
      </div>
    </>
  );
}
