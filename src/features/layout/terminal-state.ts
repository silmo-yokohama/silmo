// 仕様: SCR-terminal
import { bootedLines } from '@/domain/terminal/boot';
import type { Outcome } from '@/domain/terminal/delivery';
import type { Greeting, OutputLine, Result, Shell, Step } from '@/domain/terminal/lines';

/** 画面に残す行の上限。流し続けても、重くならない数にした */
const MAX_LINES = 1000;

export type TerminalLine =
  | OutputLine
  /** 読み込みに失敗したときの「もう一度試す」。押すと、失敗した画面をその場で読み直す */
  | { kind: 'retry'; retry: () => void }
  /** 問い合わせを送っている間の進み具合 */
  | { kind: 'delivery'; outcome: Promise<Outcome> };

export type TerminalState = {
  lines: { id: number; line: TerminalLine }[];
  nextId: number;
  shell: Shell;
  history: string[];
  /** 起動演出を流しているか */
  booting: boolean;
  /** 流しているジョークスクリプト。流していなければ `null` */
  playing: { name: string; steps: readonly Step[] } | null;
  /** 最後に流し終わったスクリプトの名前。読み上げで伝える */
  played: string | null;
  /** 起動演出かスクリプトの間に出ようとした行。済んだら出す */
  held: TerminalLine[];
  /** 自動で打っている途中の文字。打っていなければ `null` */
  typing: string | null;
  /** `claude` が考えている間の言葉。考えていなければ `null` */
  thinking: string | null;
  /** コマンドで開こうとしているファイル。打った行がもうあるので、`code` の行を足さない */
  opening: string | null;
};

export const INITIAL_STATE: TerminalState = {
  lines: [],
  nextId: 0,
  shell: { place: 'container', up: true },
  history: [],
  booting: true,
  playing: null,
  played: null,
  held: [],
  typing: null,
  thinking: null,
  opening: null,
};

export type TerminalAction =
  /** 起動演出かスクリプトを1こま進める */
  | { type: 'step'; step: Step }
  | { type: 'booted'; greeting: Greeting; now: Date }
  /** スクリプトを終える。`rest` は、まだ出していない行 */
  | { type: 'played'; rest: readonly OutputLine[] }
  | { type: 'typing'; text: string | null }
  | { type: 'ran'; command: string; result: Result; current: string }
  | { type: 'opened'; file: string }
  | { type: 'printed'; lines: TerminalLine[] };

function append(state: TerminalState, lines: readonly TerminalLine[]): TerminalState {
  const added = lines.map((line, i) => ({ id: state.nextId + i, line }));
  return {
    ...state,
    lines: [...state.lines, ...added].slice(-MAX_LINES),
    nextId: state.nextId + lines.length,
  };
}

export function terminalReducer(state: TerminalState, action: TerminalAction): TerminalState {
  switch (action.type) {
    case 'step':
      if ('typing' in action.step) return { ...state, typing: action.step.typing };
      if ('thinking' in action.step) return { ...state, thinking: action.step.thinking };
      return append({ ...state, typing: null, thinking: null }, [action.step.line]);
    case 'booted':
      // 番号を最初から振り直す。もう出ている行は同じ番号になるので、作り直されず、読み上げもされない
      return append({ ...state, booting: false, typing: null, lines: [], nextId: 0, held: [] }, [
        ...bootedLines(action.greeting, action.now),
        ...state.held,
      ]);
    case 'played':
      return append(
        {
          ...state,
          playing: null,
          // `claude` の返事は行ごとに読み上げるので、終わったことは伝えない
          played: state.shell.place === 'claude' ? state.played : (state.playing?.name ?? null),
          typing: null,
          thinking: null,
          held: [],
        },
        [...action.rest, ...state.held],
      );
    case 'typing':
      return { ...state, typing: action.text };
    case 'ran': {
      const { command, result, current } = action;
      const next: TerminalState = {
        ...state,
        typing: null,
        playing: result.play ?? null,
        shell: { ...state.shell, ...result.shell },
        // `claude` に送った文は、シェルのコマンドではないので残さない
        history:
          command && command !== state.history.at(-1) && state.shell.place !== 'claude'
            ? [...state.history, command]
            : state.history,
        opening: result.open && result.open !== current ? result.open : null,
      };
      if (result.clear) return { ...next, lines: [] };
      return append(next, [
        { kind: 'input', place: state.shell.place, text: command },
        ...result.lines,
      ]);
    }
    case 'opened': {
      // `claude` の入力欄に、シェルのコマンドの行は出さない
      if (state.opening === action.file || state.shell.place === 'claude') {
        return { ...state, opening: null };
      }
      const line: TerminalLine = {
        kind: 'input',
        place: state.shell.place,
        text: `code ${action.file}`,
      };
      return print({ ...state, opening: null }, [line]);
    }
    case 'printed':
      return print(state, action.lines);
  }
}

/** 起動演出とスクリプトの間は、割り込まないように取っておく */
function print(state: TerminalState, lines: TerminalLine[]): TerminalState {
  return state.booting || state.playing
    ? { ...state, held: [...state.held, ...lines] }
    : append(state, lines);
}

/** 一番下からこのくらいのずれなら、下に付いていく（px） */
const FOLLOW_MARGIN = 16;

/**
 * 出力がスクロールしたあとも、一番下に付いていくか。
 * 上へ動いたときだけやめる。パネルを続けて縮めると、合わせ直す前に下とのずれが開くので、ずれだけでは決めない
 * @param previousTop 前にスクロールしたときの位置
 */
export function keepsFollowing(
  following: boolean,
  previousTop: number,
  box: { scrollTop: number; clientHeight: number; scrollHeight: number },
): boolean {
  const atBottom = box.scrollTop + box.clientHeight >= box.scrollHeight - FOLLOW_MARGIN;
  return atBottom || (following && box.scrollTop >= previousTop);
}
