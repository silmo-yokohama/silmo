"use client";
// 仕様: SCR-terminal, SCR-play
import { memo } from "react";

import { CodeView } from "@/components/ui/code/CodeView";
import { kinako, LOGO, WORKING_FOLDER } from "@/domain/terminal/lines";

import { CommitGraph } from "../CommitGraph";
import { Prompt } from "./Prompt";
import { Train } from "./Train";
import type { TerminalLine } from "./usePrint";

/**
 * `claude` の起動画面。並びと英語は、本物の Claude Code の枠つきの画面に合わせた。
 * マスコットは他社のものなので、猫のきなこにする。版は、本物にない番号にする
 */
function ClaudeWelcome() {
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

type Props = {
  line: TerminalLine;
  /** 演出の間や、ほかのコマンドを打って見せている間は押せない */
  disabled: boolean;
  onCommand: (command: string) => void;
};

/** ターミナルに出た1行。1文字打つたびに全部の行を描き直さないように、変わった行だけを描く */
export const OutputRow = memo(function OutputRow(props: Props) {
  const { line, disabled, onCommand } = props;
  switch (line.kind) {
    case "input":
      return (
        <p className="terminal-text">
          <Prompt place={line.place} />
          {line.text}
        </p>
      );
    case "text":
      return (
        <p className="terminal-text" data-tone={line.tone}>
          {line.text}
        </p>
      );
    case "header":
      return (
        <p className="terminal-row text-muted">
          <span>{line.label}</span>
          <span>{line.text}</span>
          <span className="terminal-note">{line.note}</span>
        </p>
      );
    case "row":
      return (
        <button
          type="button"
          className="terminal-row terminal-link"
          data-narrow={line.narrow}
          aria-disabled={disabled}
          onClick={() => onCommand(line.command)}
        >
          <span className="text-link">{line.label}</span>
          <span>{line.text}</span>
          {line.note && <span className="terminal-note">{line.note}</span>}
        </button>
      );
    case "source":
      return <CodeView source={line.source} language={line.language} />;
    case "graph":
      return (
        <CommitGraph
          rows={line.rows}
          disabled={disabled}
          onPick={(id) => onCommand(`works ${id}`)}
        />
      );
    case "claude":
      return <ClaudeWelcome />;
    case "train":
      return <Train />;
    case "logo":
      return (
        <pre role="img" aria-label="SilMo" className="terminal-logo">
          {LOGO}
        </pre>
      );
    case "live":
      return line.node;
  }
});
