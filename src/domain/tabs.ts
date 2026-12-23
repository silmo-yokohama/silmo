// 仕様: SCR-common, SCR-play
// 設計: ARC-pages
import { README, toPath } from "./files";

/**
 * 開いているタブと、どのファイルが出ているか。移り終わるまでの間は、出ているものと `target` が違う
 */
type State = {
  tabs: readonly string[];
  /** 今の住所のファイル */
  page: string;
  /** `page` の手前に出している、住所のないファイル */
  cover: string | undefined;
  /** 最後に開くと決めたファイル */
  target: string;
  /** 戻る・進むで、住所だけが先に `page` から離れているか */
  addressLeft: boolean;
};

/** 前に出ているファイル */
export const frontOf = ({ page, cover }: Pick<State, "page" | "cover">) =>
  cover ?? page;

/**
 * 開け閉めしたあとのタブと、住所の移り方。
 * - open: `target` の住所へ移る
 * - stay: 途中の移動をやめて、今の住所に残る
 * - return: 住所がもう離れているので、戻り先を履歴から消さないように、今の住所を足して戻る
 */
export type Change = Pick<State, "cover" | "target"> & {
  tabs: string[];
  move: "open" | "stay" | "return" | "none";
};

/**
 * 住所の移り方を、履歴の動かし方と行き先にする。動かさないなら `undefined`
 * @param pathname 今の住所
 */
export function routeOf(
  { move, target }: Pick<Change, "move" | "target">,
  pathname: string,
): { method: "push" | "replace"; path: string } | undefined {
  switch (move) {
    case "open":
      return { method: "push", path: toPath(target) };
    case "stay":
      return { method: "replace", path: pathname };
    case "return":
      return { method: "push", path: pathname };
    case "none":
      return undefined;
  }
}

/** 開いたファイルを、開いた順の最後に足す。もう開いていれば、並びは変えない */
export const addTab = (tabs: readonly string[], file: string): string[] =>
  tabs.includes(file) ? [...tabs] : [...tabs, file];

/** 閉じられるか。README.md だけのときは、閉じても同じものが開くので閉じられない */
export const isClosable = (tabs: readonly string[], file: string) =>
  tabs.length > 1 || file !== README;

/**
 * ファイルを開く
 * @param hasAddress 住所のあるファイルか。なければ、今の住所のまま手前に出す
 */
export function openTab(
  state: State,
  file: string,
  hasAddress: (file: string) => boolean,
): Change {
  const { page, target, addressLeft } = state;
  const tabs = addTab(state.tabs, file);
  const covers = !hasAddress(file);
  if (!covers && file !== page) {
    // 手前のファイルは、移り終わるまで出しておく。先に消すと、後ろのページが一瞬見える
    return { tabs, cover: state.cover, target: file, move: "open" };
  }
  const moving = target !== frontOf(state);
  return {
    tabs,
    cover: covers ? file : undefined,
    target: file,
    move: addressLeft ? "return" : moving ? "stay" : "none",
  };
}

/**
 * タブを閉じる。前に出ているタブを閉じたら左隣を、左隣がなければ右隣を開く。1つも残らなければ README.md を開く。
 * 移っている途中なら、これから前に出るファイルを、前に出ているものとして扱う
 */
export function closeTab(
  state: State,
  file: string,
  hasAddress: (file: string) => boolean,
): Change {
  const { cover, target } = state;
  const index = state.tabs.indexOf(file);
  const tabs = state.tabs.filter((tab) => tab !== file);
  if (tabs.length > 0 && file !== target) {
    return { tabs, cover, target, move: "none" };
  }
  const next = tabs[Math.max(0, index - 1)] ?? README;
  return openTab({ ...state, tabs }, next, hasAddress);
}

/**
 * ファイルそのものが消えたとき、開いていたタブも消す。消えるのは住所のないファイルだけなので、住所は動かさない。
 * 前に出ていたファイルが消えたら、後ろのページを出す
 */
export function dropTabs(
  state: State,
  gone: readonly string[],
  hasAddress: (file: string) => boolean,
): Change {
  const { page, target } = state;
  const isGone = (file: string) => gone.includes(file);
  const tabs = state.tabs.filter((tab) => !isGone(tab));
  const cover = state.cover && !isGone(state.cover) ? state.cover : undefined;
  if (!isGone(target)) return { tabs, cover, target, move: "none" };
  return {
    // 見つからない画面には、タブがない
    tabs: hasAddress(page) ? addTab(tabs, page) : tabs,
    cover,
    target: page,
    move: "none",
  };
}
