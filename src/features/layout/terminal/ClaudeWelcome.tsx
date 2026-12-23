// 仕様: SCR-play
import { kinako, WORKING_FOLDER } from "@/domain/terminal/lines";

/**
 * `claude` の起動画面。並びと英語は、本物の Claude Code の枠つきの画面に合わせた。
 * マスコットは他社のものなので、猫のきなこにする。版は、本物にない番号にする
 */
export function ClaudeWelcome() {
  return (
    <div className="claude-welcome">
      <p className="claude-title">
        Claude Code <span className="text-muted">v127.0.0.1</span>
      </p>
      <div className="grid justify-items-center text-center">
        <p className="font-semibold text-bright">Welcome back!</p>
        <pre aria-hidden="true" className="claude-cat">
          {kinako()}
        </pre>
        <div className="text-muted">
          <p>Opus · Claude Max</p>
          <p>{WORKING_FOLDER}</p>
        </div>
      </div>
      <div className="claude-tips">
        <p className="claude-heading">Tips for getting started</p>
        <p>Run /init to create a CLAUDE.md file with instructions for Claude</p>
        <hr />
        <p className="claude-heading">Recent activity</p>
        <p className="text-muted">No recent activity</p>
      </div>
    </div>
  );
}
