'use client';
// 仕様: SCR-terminal
import { useEffect, useState } from 'react';

import { CodeView } from '@/components/ui/code/CodeView';
import type { Place } from '@/domain/terminal/lines';

import { CommitGraph } from './CommitGraph';
import type { TerminalLine } from './terminal-state';
import { useReducedMotion } from './useReducedMotion';

/** プロンプト。スマホでは、打つ所を広く取るために短くする */
export function Prompt({ place }: { place: Place }) {
  if (place === 'claude') return <span className="shrink-0 whitespace-pre text-muted">❯ </span>;
  return (
    <span className="shrink-0 whitespace-pre">
      {place === 'container' ? (
        <span className="text-term-ok">silmo</span>
      ) : (
        <span className="text-link">
          guest<span className="max-md:hidden">@silmo.jp</span>
        </span>
      )}
      :<span className="text-term-path">~</span>${' '}
    </span>
  );
}

/** 文字で描いた SilMo。コンテナに入ったときに出す */
const LOGO = [
  ' ____  _ _ __  __',
  '/ ___|(_) |  \\/  | ___',
  '\\___ \\| | | |\\/| |/ _ \\',
  ' ___) | | | |  | | (_) |',
  '|____/|_|_|_|  |_|\\___/',
].join('\n');

/** `claude` の起動画面。本物のマスコットは他社のものなので、猫のきなこを出す */
function ClaudeWelcome() {
  return (
    <div className="claude-welcome">
      <pre aria-hidden="true" className="leading-tight text-term-error">
        {[' /\\_/\\', '( o.o )', ' > ^ <'].join('\n')}
      </pre>
      <div>
        <p className="font-semibold text-bright">Claude Code</p>
        <p>プラン: 切れています</p>
        <p className="text-muted">~/yokohama</p>
      </div>
    </div>
  );
}

const TRAIN = [' ____  ____', '|[]  ||[] |___', '|___________|_>', ' o-o    o-o'];
/** 走り始めの位置（文字数）と、画面から出きるまでに進む数 */
const TRAIN_FROM = 36;
const TRAIN_LENGTH = 16;

/** 右から左へ1回だけ走る機関車。出きったら消える */
function Train() {
  const reduced = useReducedMotion();
  const [moved, setMoved] = useState(0);
  const gone = moved >= TRAIN_FROM + TRAIN_LENGTH;
  useEffect(() => {
    if (reduced || gone) return;
    const timer = setTimeout(() => setMoved(moved + 2), 60);
    return () => clearTimeout(timer);
  }, [reduced, gone, moved]);

  if (gone) return null;
  const left = TRAIN_FROM - (reduced ? TRAIN_FROM : moved);
  return (
    <pre aria-hidden="true" className="overflow-hidden leading-tight text-term-ok">
      {TRAIN.map((line) => (left >= 0 ? ' '.repeat(left) + line : line.slice(-left))).join('\n')}
    </pre>
  );
}

type Props = { line: TerminalLine; onCommand: (command: string) => void; disabled: boolean };

/** ターミナルに出た1行 */
export function OutputRow({ line, onCommand, disabled }: Props) {
  switch (line.kind) {
    case 'input':
      return (
        <p className="terminal-input-line">
          <Prompt place={line.place} />
          <span>{line.text}</span>
        </p>
      );
    case 'text':
      return (
        <p className="terminal-text" data-tone={line.tone}>
          {line.text}
        </p>
      );
    case 'header':
      return (
        <p className="terminal-row text-muted">
          <span>{line.label}</span>
          <span>{line.text}</span>
          <span className="terminal-note">{line.note}</span>
        </p>
      );
    case 'row':
      return (
        <button
          type="button"
          className="terminal-row terminal-link"
          data-narrow={line.narrow}
          title={line.command}
          aria-disabled={disabled}
          onClick={() => onCommand(line.command)}
        >
          <span className="text-link">{line.label}</span>
          <span>{line.text}</span>
          {line.note && <span className="terminal-note">{line.note}</span>}
        </button>
      );
    case 'source':
      return <CodeView source={line.source} language={line.language} />;
    case 'graph':
      return (
        <CommitGraph
          rows={line.rows}
          onPick={(id) => onCommand(`works ${id}`)}
          disabled={disabled}
        />
      );
    case 'logo':
      return (
        <pre
          role="img"
          aria-label="SilMo"
          className="my-1.5 overflow-hidden leading-[1.15] font-bold text-link"
        >
          {LOGO}
        </pre>
      );
    case 'claude':
      return <ClaudeWelcome />;
    case 'train':
      return <Train />;
    case 'retry':
      return (
        <button type="button" className="terminal-chip my-1" onClick={line.retry}>
          もう一度試す
        </button>
      );
  }
}
