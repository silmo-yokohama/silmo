// 仕様: SCR-play

/** Ctrl+C か。大文字に固定していても効かせる。Shift を足した Ctrl+Shift+C は、写すキーに使う端末がある */
export const isInterrupt = (
  event: Pick<KeyboardEvent, "ctrlKey" | "shiftKey" | "key">,
): boolean =>
  event.ctrlKey && !event.shiftKey && event.key.toLowerCase() === "c";

/**
 * ターミナルが見えていないか。隠しているときと、ブランチの一覧などが手前に開いているとき
 * @param input ターミナルの打つ欄
 * @param page ページの全体
 */
export const isTerminalHidden = (
  input: Pick<Element, "closest"> | null,
  page: Pick<ParentNode, "querySelector">,
): boolean =>
  Boolean(input?.closest("[hidden]")) ||
  page.querySelector("dialog[open]") !== null;
