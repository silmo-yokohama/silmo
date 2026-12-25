// 仕様: SCR-settings
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import {
  DEFAULT_SETTINGS,
  settingsSource,
  type Settings,
} from "@/domain/settings";

import { SETTINGS_KEY, TEXT_ZOOM } from "./appearance-script";

/** 画面の代わり。色と文字の大きさが、どう付いたかを見る */
function fakePage() {
  const root = {
    dataset: {} as Record<string, string>,
    style: { setProperty: vi.fn() },
  };
  const bar = { setAttribute: vi.fn() };
  return {
    root,
    bar,
    document: {
      documentElement: root,
      querySelector: (selector: string) =>
        selector === 'meta[name="theme-color"]' ? bar : null,
    },
  };
}

let page: ReturnType<typeof fakePage>;
let saved: Map<string, string>;
let tab: EventTarget;
let store: typeof import("./settings-store");

const storage = () => ({
  getItem: (key: string) => saved.get(key) ?? null,
  setItem: (key: string, value: string) => void saved.set(key, value),
});
const change = (settings: Partial<Settings>) =>
  settingsSource({ ...DEFAULT_SETTINGS, ...settings });
/** 別のタブが保存を変えたときの知らせ */
const notify = (key: string | null) =>
  tab.dispatchEvent(Object.assign(new Event("storage"), { key }));
/** 戻る・進むで、画面が出てきた知らせ。`persisted` は、しまってあった画面か */
const show = (persisted: boolean) =>
  tab.dispatchEvent(Object.assign(new Event("pageshow"), { persisted }));

beforeEach(async () => {
  page = fakePage();
  saved = new Map();
  tab = new EventTarget();
  vi.stubGlobal("document", page.document);
  vi.stubGlobal("window", tab);
  vi.stubGlobal("localStorage", storage());
  vi.stubGlobal("getComputedStyle", () => ({
    getPropertyValue: (name: string) =>
      name === "--color-panel" ? " #21222c" : "",
  }));
  // 読んだ設定は部品の外に置いてあるので、テストごとに読み込み直す
  vi.resetModules();
  store = await import("./settings-store");
});
afterEach(() => vi.unstubAllGlobals());

test("変えたら、画面に効かせて、ブラウザに残し、使っている所に知らせる", () => {
  const listener = vi.fn();
  store.subscribeSettings(listener);
  store.changeSetting("theme", "dracula");
  store.changeSetting("fontSize", 18);

  expect(store.getSettings()).toEqual({
    ...DEFAULT_SETTINGS,
    theme: "dracula",
    fontSize: 18,
  });
  expect(saved.get(SETTINGS_KEY)).toBe(
    change({ theme: "dracula", fontSize: 18 }),
  );
  expect(page.root.dataset["theme"]).toBe("dracula");
  expect(page.root.style.setProperty).toHaveBeenCalledWith(
    TEXT_ZOOM,
    String(18 / 14),
  );
  expect(page.bar.setAttribute).toHaveBeenCalledWith("content", "#21222c");
  expect(listener).toHaveBeenCalledTimes(2);
});

test("残してある設定から始める", () => {
  saved.set(SETTINGS_KEY, change({ indent: 4 }));
  expect(store.getSettings().indent).toBe(4);
});

test("保存を止めているブラウザでも、開いている間は効く", () => {
  const refuse = () => {
    throw new Error("SecurityError");
  };
  vi.stubGlobal("localStorage", { getItem: refuse, setItem: refuse });
  expect(store.getSettings()).toEqual(DEFAULT_SETTINGS);
  store.subscribeSettings(() => {});
  store.changeSetting("theme", "light");
  // 戻る・進むで出てきても、読み直して消してしまわない
  show(true);
  expect(store.getSettings().theme).toBe("light");
  expect(page.root.dataset["theme"]).toBe("light");
});

describe("別のタブで変えたとき", () => {
  test("同じ設定にし、全部消されたら最初の値に戻す", () => {
    store.subscribeSettings(() => {});
    saved.set(SETTINGS_KEY, change({ theme: "monokai" }));
    notify(SETTINGS_KEY);
    expect(page.root.dataset["theme"]).toBe("monokai");

    saved.clear();
    notify(null);
    expect(store.getSettings()).toEqual(DEFAULT_SETTINGS);
  });

  test("ほかの保存が変わっても、何もしない。使う所がなくなったら聞くのをやめる", () => {
    const listener = vi.fn();
    const stop = store.subscribeSettings(listener);
    notify("other");
    stop();
    saved.set(SETTINGS_KEY, change({ theme: "monokai" }));
    notify(SETTINGS_KEY);
    show(true);
    expect(listener).not.toHaveBeenCalled();
    expect(page.root.dataset["theme"]).toBeUndefined();
  });
});

test("しまってあった画面が戻る・進むで出てきたら、その間に変わった設定に合わせる", () => {
  store.subscribeSettings(() => {});
  saved.set(SETTINGS_KEY, change({ theme: "light" }));
  show(false);
  expect(page.root.dataset["theme"]).toBeUndefined();
  show(true);
  expect(page.root.dataset["theme"]).toBe("light");
});
