// 仕様: SCR-terminal
import { recall, type Recalled } from "./input";

/** 打つ行の中身と、それを履歴や候補で入れ替えている途中の様子 */
export type Draft = {
  text: string;
  caret: number;
  /** ↑↓ で見ている履歴 */
  recalled?: Recalled | undefined;
  /** Tab と矢印で選んでいる候補の番号と、選ぶ前に打っていた文字と、見ていた履歴 */
  picked?:
    | { index: number; typed: string; recalled: Recalled | undefined }
    | undefined;
  /** Esc で候補を閉じたか */
  closed?: boolean;
};

/** 打った文字。履歴と候補は選んでいないことになり、閉じた候補もまた出る */
export const typeDraft = (text: string, caret = text.length): Draft => ({
  text,
  caret,
});

/**
 * カーソルを動かす。`text` は、動かしたときに欄に入っていた文字。
 * ブラウザの知らせは、候補や履歴で文字を入れ替えたあとに届くことがある。前の文字での位置なら使わない。
 * 動いていなければ同じものを返し、描き直しを省く
 */
export const moveCaret = (draft: Draft, text: string, caret: number): Draft =>
  draft.text === text && draft.caret !== caret ? { ...draft, caret } : draft;

/** 候補を探すもとの文字。選んでいる間は一覧が変わらないように、選ぶ前の文字のままにする */
export const typedOf = ({ text, picked }: Draft): string =>
  picked?.typed ?? text;

/** ↑↓ で履歴を動く。動けなければ、そのまま */
export function recallDraft(
  draft: Draft,
  history: readonly string[],
  step: 1 | -1,
): Draft {
  const next = recall(history, draft.recalled, draft.text, step);
  return next ? { ...typeDraft(next.text), recalled: next.recalled } : draft;
}

/** 候補を選んで、打つ行に入れる */
export const pickDraft = (
  draft: Draft,
  index: number,
  line: string,
): Draft => ({
  ...typeDraft(line),
  picked: {
    index,
    typed: typedOf(draft),
    recalled: draft.picked ? draft.picked.recalled : draft.recalled,
  },
});

/** 候補を閉じる。選んでいる途中なら、選ぶ前の文字と履歴に戻す */
export function closeDraft(draft: Draft): Draft {
  const { picked } = draft;
  if (!picked) return { ...draft, closed: true };
  const { typed, recalled } = picked;
  return { ...typeDraft(typed), recalled, closed: true };
}
