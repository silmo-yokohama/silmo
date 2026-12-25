"use client";
// 仕様: SCR-common, SCR-settings
// 設計: ARC-pages
import { useLayoutEffect, useRef } from "react";

import { fromSavedPosition, toSavedPosition } from "@/domain/scroll-position";

import { TEXT_ZOOM } from "./settings/appearance-script";
import { useSettings } from "./settings/settings-store";

/** 今、画面に効いている文字の大きさの倍率 */
const zoom = () =>
  Number(
    getComputedStyle(document.documentElement).getPropertyValue(TEXT_ZOOM),
  );

/**
 * 箱の表示の位置を `view` ごとに覚え、`view` が変わったら戻す。初めて出すものは一番上から始める。
 * ブラウザは画面全体の位置しか戻さないので、自分で戻す。設定で文字の大きさを変えても同じ所に戻す
 */
export function useScrollPosition<T extends HTMLElement>(view: string) {
  const box = useRef<T>(null);
  const { fontSize } = useSettings();
  const positions = useRef(new Map<string, number>());

  useLayoutEffect(() => {
    if (box.current)
      box.current.scrollTop = fromSavedPosition(
        positions.current.get(view),
        zoom(),
      );
  }, [view, fontSize]);

  const remember = () => {
    if (box.current)
      positions.current.set(
        view,
        toSavedPosition(box.current.scrollTop, zoom()),
      );
  };
  return { box, remember };
}
