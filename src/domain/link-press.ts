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

/**
 * 押されたリンクを、枠がタブで開いてよいか。
 * 新しいタブやウィンドウで開く押し方、外のサイト、ページの中の場所を指すものは、ブラウザに任せる
 */
export function opensInFrame(
  press: Press,
  link: PressedLink,
  origin: string,
): boolean {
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
