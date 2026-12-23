// 仕様: SCR-terminal
import type { Result } from "@/domain/terminal/commands";
import type { OutputLine, Shell, Step } from "@/domain/terminal/lines";

import type { PrintedLine, TerminalLine } from "./usePrint";

/** 画面に残す行の上限。打ち続けても、重くならない数にした */
const MAX_LINES = 1000;

export type TerminalState = {
  lines: { id: number; line: TerminalLine }[];
  nextId: number;
  shell: Shell;
  history: string[];
  /** 起動演出を流しているか */
  booting: boolean;
  /** 起動演出の間に出ようとした行。済んだら出す */
  held: TerminalLine[];
  /** 自動で打っている途中の文字 */
  typing: string;
  /** コマンドで開こうとしているファイル。打った行がもうあるので、`code` の行を足さない */
  opening: string | null;
  /** `cat` で読んでいるファイル。続けて打つと、いくつか並ぶ */
  reading: string[];
};

export const INITIAL_STATE: TerminalState = {
  lines: [],
  nextId: 0,
  shell: { place: "container", up: true },
  history: [],
  booting: true,
  held: [],
  typing: "",
  opening: null,
  reading: [],
};

export type TerminalAction =
  /** 起動演出か、押したコマンドを打つ流れを、1こま進める */
  | { type: "step"; step: Step }
  /** 起動演出が済んだ。`lines` は、演出で出した行も入れた全部 */
  | { type: "booted"; lines: readonly OutputLine[] }
  /** コマンドを動かした。`target` は、そのとき開いているか、開こうとしているファイル */
  | { type: "ran"; command: string; result: Result; target: string }
  | { type: "reading"; file: string }
  /** 読み終わった。読めなかったときも、`lines` に伝える行を入れて送る */
  | { type: "read"; file: string; lines: readonly TerminalLine[] }
  /** ファイルが開いた。戻る・進むで移ったときも入る */
  | { type: "opened"; file: string }
  | { type: "printed"; lines: readonly PrintedLine[] };

function append(
  state: TerminalState,
  added: readonly TerminalLine[],
): TerminalState {
  const lines = [
    ...state.lines,
    ...added.map((line, i) => ({ id: state.nextId + i, line })),
  ];
  return {
    ...state,
    lines: lines.slice(-MAX_LINES),
    nextId: state.nextId + added.length,
  };
}

/** 起動演出の間は、割り込まないように取っておく */
function print(
  state: TerminalState,
  printed: readonly PrintedLine[],
): TerminalState {
  const { place } = state.shell;
  const lines = printed.map(
    (line): TerminalLine =>
      line.kind === "command"
        ? { kind: "input", place, text: line.text }
        : line,
  );
  return state.booting
    ? { ...state, held: [...state.held, ...lines] }
    : append(state, lines);
}

export function terminalReducer(
  state: TerminalState,
  action: TerminalAction,
): TerminalState {
  switch (action.type) {
    case "step": {
      const { step } = action;
      return "typing" in step
        ? { ...state, typing: step.typing }
        : append({ ...state, typing: "" }, [step.line]);
    }
    case "booted":
      // 番号を最初から振り直す。もう出ている行は同じ番号になるので、作り直されず、読み上げもされない
      return append(
        {
          ...state,
          booting: false,
          typing: "",
          lines: [],
          nextId: 0,
          held: [],
        },
        [...action.lines, ...state.held],
      );
    case "ran": {
      const { command, result, target } = action;
      const { shell, history } = state;
      const next: TerminalState = {
        ...state,
        typing: "",
        shell: { ...shell, ...result.shell },
        history:
          command && command !== history.at(-1)
            ? [...history, command]
            : history,
        // もう開いているファイルは「開いた」が来ないので、覚えておくと、次に開いた行が消える
        opening: result.open && result.open !== target ? result.open : null,
      };
      if (result.clear) return { ...next, lines: [] };
      return append(next, [
        { kind: "input", place: shell.place, text: command },
        ...result.lines,
      ]);
    }
    case "reading":
      return { ...state, reading: [...state.reading, action.file] };
    case "read":
      return append(
        {
          ...state,
          // 同じファイルを続けて読んでいたら、1つだけ外す
          reading: state.reading.filter(
            (_, i, all) => i !== all.indexOf(action.file),
          ),
        },
        action.lines,
      );
    case "opened": {
      // 打って見せている途中のコマンドは、ここで取りやめになる
      const typing = state.booting ? state.typing : "";
      const next = { ...state, opening: null, typing };
      if (state.opening === action.file) return next;
      return print(next, [{ kind: "command", text: `code ${action.file}` }]);
    }
    case "printed":
      return print(state, action.lines);
  }
}
