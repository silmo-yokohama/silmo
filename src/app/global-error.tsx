"use client";
// 仕様: SCR-common, SCR-settings
import { useLayoutEffect } from "react";

import { LOAD_FAILURE, RETRY } from "@/domain/failure";
import { SITE_NAME } from "@/domain/site";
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
        <title>{`${LOAD_FAILURE.title} | ${SITE_NAME}`}</title>
        <main className="preview">
          <h1>{LOAD_FAILURE.title}</h1>
          <p>{LOAD_FAILURE.reason}</p>
          <button
            type="button"
            className="chip-button my-1"
            onClick={() => window.location.reload()}
          >
            {RETRY}
          </button>
        </main>
      </body>
    </html>
  );
}
