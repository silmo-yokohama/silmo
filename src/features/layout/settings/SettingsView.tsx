"use client";
// 仕様: SCR-settings
import { useId, useState } from "react";

import { CLARITY_SECRET } from "@/components/ui/clarity-marks";

import {
  choiceOf,
  DEFAULT_SETTINGS,
  SETTING_ITEMS,
  searchSettings,
  type SettingItemOf,
  type Settings,
} from "@/domain/settings";

import { changeSetting, useSettings } from "./settings-store";

const CATEGORIES = [...new Set(SETTING_ITEMS.map(({ category }) => category))];

type SettingRowProps<Id extends keyof Settings> = {
  item: SettingItemOf<Id>;
  settings: Settings;
};

function SettingRow<Id extends keyof Settings>(props: SettingRowProps<Id>) {
  const { item, settings } = props;
  const id = useId();
  const { category, title, description, choices } = item;
  const value = settings[item.id];
  const initial = DEFAULT_SETTINGS[item.id];
  const choose = (text: string) => {
    const chosen = choiceOf(item, text);
    if (chosen !== undefined) changeSetting(item.id, chosen);
  };
  return (
    <div className="setting" data-changed={value !== initial}>
      <h3>
        <label htmlFor={id}>
          <span className="font-normal text-muted">{category}: </span>
          {title}
        </label>
        {value !== initial && <span className="sr-only">（変更済み）</span>}
      </h3>
      {typeof value === "boolean" ? (
        <p className="setting-check">
          <input
            id={id}
            type="checkbox"
            checked={value}
            onChange={(event) => choose(String(event.target.checked))}
          />
          <label htmlFor={id}>{description}</label>
        </p>
      ) : (
        <>
          <p id={`${id}-note`}>{description}</p>
          <select
            id={id}
            value={String(value)}
            aria-describedby={`${id}-note`}
            onChange={({ target }) => {
              choose(target.value);
              // 文字を大きくすると下へずれるので、選んだ欄が隠れたら、見える所まで送る
              requestAnimationFrame(() =>
                target.scrollIntoView({ block: "nearest" }),
              );
            }}
          >
            {choices.map((choice) => (
              <option key={choice.label} value={String(choice.value)}>
                {choice.label}
                {choice.value === initial && "（既定）"}
              </option>
            ))}
          </select>
        </>
      )}
    </div>
  );
}

/** 設定の画面。変えたら、その場で効く */
export function SettingsView() {
  const settings = useSettings();
  const [query, setQuery] = useState("");
  const base = useId();
  const found = searchSettings(query);
  const categories = CATEGORIES.filter((name) =>
    found.some(({ category }) => category === name),
  );
  return (
    <div className="settings">
      <h1 className="sr-only">設定</h1>
      <input
        {...CLARITY_SECRET}
        type="search"
        className="settings-search"
        aria-label="設定を検索"
        placeholder="設定を検索"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <p
        role="status"
        className={found.length > 0 ? "sr-only" : "mt-6 text-muted"}
      >
        {query.trim() &&
          (found.length > 0
            ? `${found.length}件の設定`
            : "当てはまる設定はありません。")}
      </p>
      <div className="settings-body">
        <nav aria-label="設定の分類" className="max-md:hidden">
          {categories.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => {
                const heading = document.getElementById(`${base}-${name}`);
                heading?.scrollIntoView();
                // 続けて Tab で、その分類の設定へ進めるようにする
                heading?.focus({ preventScroll: true });
              }}
            >
              {name}
            </button>
          ))}
        </nav>
        <div>
          {categories.map((name) => (
            <section key={name}>
              <h2 id={`${base}-${name}`} tabIndex={-1}>
                {name}
              </h2>
              {found
                .filter(({ category }) => category === name)
                .map((item) => (
                  <SettingRow key={item.id} item={item} settings={settings} />
                ))}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
