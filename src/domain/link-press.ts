// 仕様: SCR-common
// 設計: ARC-pages

type Press = {
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
};
type PressedLink = {
  target: string;
  origin: string;
  search: string;
  hash: string;
};

/** サイトの中のリンクを、ふつうに押したか */
function opensInFrame(press: Press, link: PressedLink, origin: string) {
  const { button, metaKey, ctrlKey, shiftKey, altKey } = press;
  const plain = button === 0 && !metaKey && !ctrlKey && !shiftKey && !altKey;
  const { target, search, hash } = link;
  return (
    plain &&
    link.origin === origin &&
    target !== "_blank" &&
    search === "" &&
    hash === ""
  );
}

/**
 * 押されたリンクの開き方。
 * - browser: ブラウザに任せる。新しいタブやウィンドウで開く押し方、外のサイト、ページの中の場所を指すもの
 * - tab: 枠がタブで開く
 * - reload: 画面を開き直す。枠の一覧にないファイルは、本文のほうが新しいので、枠ごと新しくする
 */
export function howToOpen(
  press: Press,
  link: PressedLink,
  { origin, listed }: { origin: string; listed: boolean },
): "browser" | "tab" | "reload" {
  if (!opensInFrame(press, link, origin)) return "browser";
  return listed ? "tab" : "reload";
}
