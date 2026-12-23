'use client';
// 仕様: SCR-settings
import { useId, useState } from 'react';

import {
  DEFAULT_SETTINGS,
  SETTING_ITEMS,
  searchSettings,
  type SettingItem,
  type Settings,
} from '@/domain/settings';
import { CLARITY_SECRET } from '@/components/ui/clarity/privacy-marks';

import { changeSettings, useSettings } from './settings-store';

const CATEGORIES = [...new Set(SETTING_ITEMS.map(({ category }) => category))];

function SettingRow({ item, settings }: { item: SettingItem; settings: Settings }) {
  const id = useId();
  const { category, title, description, choices } = item;
  const value = settings[item.id];
  const initial = DEFAULT_SETTINGS[item.id];
  return (
    <div className="setting" data-changed={value !== initial}>
      <h3>
        <label htmlFor={id}>
          <span className="font-normal text-muted">{category}: </span>
          {title}
        </label>
        {value !== initial && <span className="sr-only">（変更済み）</span>}
      </h3>
      {typeof value === 'boolean' ? (
        <p className="setting-check">
          <input
            id={id}
            type="checkbox"
            checked={value}
            onChange={(event) => changeSettings({ [item.id]: event.target.checked })}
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
            onChange={(event) => {
              const chosen = choices.find((choice) => String(choice.value) === event.target.value);
              if (chosen) changeSettings({ [item.id]: chosen.value });
            }}
          >
            {choices.map((choice) => (
              <option key={choice.label} value={String(choice.value)}>
                {choice.label}
                {choice.value === initial && '（既定）'}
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
  const [query, setQuery] = useState('');
  const base = useId();
  const found = searchSettings(query);
  const categories = CATEGORIES.filter((name) => found.some(({ category }) => category === name));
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
      <p role="status" className={found.length > 0 ? 'sr-only' : 'mt-6 text-muted'}>
        {query.trim() &&
          (found.length > 0 ? `${found.length}件の設定` : '当てはまる設定はありません。')}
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
        <div className="min-w-0">
          {categories.map((name) => (
            <section key={name} aria-labelledby={`${base}-${name}`}>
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
