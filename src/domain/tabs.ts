// 仕様: SCR-common
// 設計: ARC-pages
import { README } from "./files";

/**
 * 開いているタブと、前に出ているファイル（`current`）、最後に開くと決めたファイル（`target`）。
 * 移り終わるまでの間は、`current` と `target` が違う
 */
type State = {
  tabs: readonly string[];
  current: string;
  target: string;
  /** 戻る・進むで、住所だけが先に `current` から離れているか */
  addressLeft: boolean;
};

/**
 * 開け閉めしたあとのタブと、住所の移り方。`replace` は、途中の移動をやめて今の住所に残る。
 * 住所がもう離れているときは、戻り先を履歴から消さないように、`push` で今のファイルへ戻る
 */
export type Change = {
  tabs: string[];
  target: string;
  move: "push" | "replace" | "none";
};

/** 開いたファイルを、開いた順の最後に足す。もう開いていれば、並びは変えない */
export const addTab = (tabs: readonly string[], file: string): string[] =>
  tabs.includes(file) ? [...tabs] : [...tabs, file];

/** 閉じられるか。README.md だけのときは、閉じても同じものが開くので閉じられない */
export const isClosable = (tabs: readonly string[], file: string) =>
  tabs.length > 1 || file !== README;

export function openTab(state: State, file: string): Change {
  const { current, target, addressLeft } = state;
  const tabs = addTab(state.tabs, file);
  if (file !== current || addressLeft) {
    return { tabs, target: file, move: "push" };
  }
  return { tabs, target: file, move: target === current ? "none" : "replace" };
}

/**
 * タブを閉じる。前に出ているタブを閉じたら左隣を、左隣がなければ右隣を開く。1つも残らなければ README.md を開く。
 * 移っている途中なら、これから前に出るファイルを、前に出ているものとして扱う
 */
export function closeTab(state: State, closing: string): Change {
  const { tabs, target } = state;
  const rest = tabs.filter((tab) => tab !== closing);
  if (rest.length > 0 && closing !== target) {
    return { tabs: rest, target, move: "none" };
  }
  const left = Math.max(0, tabs.indexOf(closing) - 1);
  return openTab({ ...state, tabs: rest }, rest[left] ?? README);
}
