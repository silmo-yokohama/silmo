"use client";
// 仕様: SCR-terminal
import { memo } from "react";

import { CodeView } from "@/components/ui/code/CodeView";
import { LOGO } from "@/domain/terminal/lines";

import type { TerminalLine } from "./usePrint";
import { Prompt } from "./Prompt";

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
