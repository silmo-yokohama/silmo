// 仕様: SCR-common, SCR-play
// 設計: ARC-pages

/**
 * 戻る・進むを受け取る。住所が変わるのを待つと、同じ住所の履歴へ動いたときに気づけないので、ブラウザの知らせを直接受ける
 * @returns 受け取るのをやめる関数。`useEffect` からそのまま返す
 */
export function onHistoryMove(listener: () => void): () => void {
  const receive = () => listener();
  window.addEventListener("popstate", receive);
  return () => window.removeEventListener("popstate", receive);
}
