"use client";
// 仕様: SCR-common
import "./globals.css";

/**
 * 枠を作れなかったとき。枠は microCMS の中身から作るので、一度も開かれていない住所を、microCMS が落ちている間に開くとここに来る。
 * ターミナルもないので、読み直すボタンだけを置く
 */
export default function GlobalError() {
  return (
    <html lang="ja">
      <body>
        <title>読み込めませんでした | SilMo</title>
        <main className="preview">
          <h1>読み込めませんでした</h1>
          <p>通信か、データの置き場所で問題が起きています。</p>
          <button
            type="button"
            className="chip-button my-1"
            onClick={() => window.location.reload()}
          >
            もう一度試す
          </button>
        </main>
      </body>
    </html>
  );
}
