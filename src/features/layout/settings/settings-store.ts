"use client";
// 仕様: SCR-settings
// 設計: ARC-pages
import { useSyncExternalStore } from "react";

import {
  DEFAULT_SETTINGS,
  parseSettings,
  settingsSource,
  type Settings,
  textZoom,
} from "@/domain/settings";

import { SETTINGS_KEY, TEXT_ZOOM } from "./appearance-script";

/** まだ読んでいなければ `null` */
let state: Settings | null = null;
/** 最後に変えた設定を、ブラウザに残せなかったか */
let unsaved = false;
const listeners = new Set<() => void>();

function read(): string | null {
  try {
    return localStorage.getItem(SETTINGS_KEY);
  } catch {
    // ブラウザの設定で保存を止めている
    return null;
  }
}

export const getSettings = () => (state ??= parseSettings(read()));

/** 色と文字の大きさを、画面全体に効かせる。読み直したときの最初の1回は、APPEARANCE_SCRIPT がする */
export function applyAppearance({ theme, fontSize }: Settings) {
  const root = document.documentElement;
  root.dataset["theme"] = theme;
  root.style.setProperty(TEXT_ZOOM, String(textZoom(fontSize)));
  // スマホのブラウザの、上のバーの色
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute(
      "content",
      getComputedStyle(root).getPropertyValue("--color-panel").trim(),
    );
}

function update(next: Settings) {
  state = next;
  applyAppearance(next);
  for (const listener of listeners) listener();
}

export function changeSetting<Id extends keyof Settings>(
  id: Id,
  value: Settings[Id],
) {
  const next = { ...getSettings(), [id]: value };
  update(next);
  try {
    localStorage.setItem(SETTINGS_KEY, settingsSource(next));
    unsaved = false;
  } catch {
    // 残せないときも、開いている間は効かせる
    unsaved = true;
  }
}

const reread = () => update(parseSettings(read()));

/** 別のタブで変えた設定にも合わせる。`key` が `null` なのは、全部消されたとき */
function onStorage({ key }: StorageEvent) {
  if (key === SETTINGS_KEY || key === null) reread();
}

/** 戻る・進むで、しまってあった画面がそのまま出てきたとき。しまわれている間は、別のタブの知らせが届かない */
function onPageShow({ persisted }: PageTransitionEvent) {
  if (persisted && !unsaved) reread();
}

function listen() {
  window.addEventListener("storage", onStorage);
  window.addEventListener("pageshow", onPageShow);
}

function unlisten() {
  window.removeEventListener("storage", onStorage);
  window.removeEventListener("pageshow", onPageShow);
}

export function subscribeSettings(listener: () => void) {
  if (listeners.size === 0) listen();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) unlisten();
  };
}

export const useSettings = () =>
  useSyncExternalStore(subscribeSettings, getSettings, () => DEFAULT_SETTINGS);
