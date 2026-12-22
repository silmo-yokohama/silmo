'use client';
// 仕様: SCR-settings
import { useSyncExternalStore } from 'react';

import {
  DEFAULT_SETTINGS,
  parseSettings,
  SETTINGS_KEY,
  settingsSource,
  type Settings,
} from '@/domain/settings';

/** まだ読んでいなければ `null` */
let state: Settings | null = null;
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
  root.dataset.theme = theme;
  root.style.setProperty('--font-size', String(fontSize));
  // スマホのブラウザの、上のバーの色
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', getComputedStyle(root).getPropertyValue('--color-panel').trim());
}

function update(next: Settings) {
  state = next;
  applyAppearance(next);
  for (const listener of listeners) listener();
}

export function changeSettings(change: Partial<Settings>) {
  const next = { ...getSettings(), ...change };
  update(next);
  try {
    localStorage.setItem(SETTINGS_KEY, settingsSource(next));
  } catch {
    // 残せないときも、開いている間は効かせる
  }
}

/** 別のタブで変えた設定にも合わせる。`key` が `null` なのは、全部消されたとき */
function onStorage({ key }: StorageEvent) {
  if (key === SETTINGS_KEY || key === null) update(parseSettings(read()));
}

export function subscribeSettings(listener: () => void) {
  if (listeners.size === 0) window.addEventListener('storage', onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener('storage', onStorage);
  };
}

export const useSettings = () =>
  useSyncExternalStore(subscribeSettings, getSettings, () => DEFAULT_SETTINGS);
