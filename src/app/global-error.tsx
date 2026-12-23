"use client";
// 仕様: SCR-common, SCR-settings
import { useLayoutEffect } from "react";

import {
  applyAppearance,
  getSettings,
} from "@/features/layout/settings/settings-store";

import "./globals.css";

/**
 * 枠を作れなかったとき。枠は microCMS の中身から作るので、一度も開かれていない住所を、microCMS が落ちている間に開くとここに来る。
 * ターミナルもないので、読み直すボタンだけを置く
 */
export default function GlobalError() {
  // 枠の html を作り直すので、選んだ配色を付け直す
  useLayoutEffect(() => applyAppearance(getSettings()), []);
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
