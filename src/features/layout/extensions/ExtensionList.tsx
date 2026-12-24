"use client";
// 仕様: SCR-extensions, SCR-works, SCR-projects, SCR-legal
// 設計: ARC-layers, ARC-guards
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { CLARITY_SECRET } from "@/components/ui/clarity-marks";
import { EntryIcon } from "@/components/ui/entry/EntryIcon";
import { Icon } from "@/components/ui/Icon";
import { WIDE_SCREEN } from "@/components/ui/wide-screen";
import { EMPTY_NOTE } from "@/domain/documents";
import { type Extension, filterExtensions } from "@/domain/extensions";
import { DOTS } from "@/domain/eyecatch";
import { ENTRY_GROUPS, type EntryFolder } from "@/domain/files";

const SEARCH_LABEL = "技術や会社名で絞り込む";

const GROUPS = Object.entries(ENTRY_GROUPS) as [EntryFolder, string][];

type RowProps = {
  extension: Extension;
  /** 今の住所か */
  current: boolean;
  /** 一覧の住所で、PC の本文に出ているか */
  shown: boolean;
};

function ExtensionRow({ extension, current, shown }: RowProps) {
  const { group, path, icon, title, summary, publisher, length, years } =
    extension;
  return (
    <li>
      <Link
        href={path}
        scroll={false}
        className="extension-row"
        aria-current={current ? "page" : undefined}
        data-shown={shown}
      >
        <EntryIcon {...icon} picture={DOTS} />
        <span className="extension-text">
          <span>
            <span className="extension-title">{title}</span>
            <span className="extension-length">
              {group === "works" && length && <Icon name="clock" size={12} />}
              {length}
            </span>
          </span>
          <span className="extension-summary">{summary}</span>
          <span>
            <span className="extension-publisher">{publisher}</span>
            <span className="extension-years">{years}</span>
          </span>
        </span>
      </Link>
    </li>
  );
}

type Props = {
  extensions: readonly Extension[];
  /** 今の住所のファイル。本文に出す一覧では、どれも選ばない */
  current?: string;
  /** 本文に出ている1件のファイル */
  shown?: string | undefined;
  /** 左の列が開いていて、この一覧が見えているか */
  visible?: boolean;
  /** 最初は閉じておくまとまり */
  folded?: readonly EntryFolder[];
};

/** 業務経歴と個人開発の一覧。左の列と、スマホの `/works` と `/projects` に出す */
export function ExtensionList(props: Props) {
  const { extensions, current, shown, visible, folded = [] } = props;
  const [query, setQuery] = useState("");
  const [closed, setClosed] = useState(folded);
  const box = useRef<HTMLDivElement>(null);

  // 開いた1件が、見えている所から外れていたら、見える所まで送る。隠れている間は送れないので、出したときにも送る。
  // スマホでは、開くとメニューが閉じる
  useEffect(() => {
    if (!shown || !visible) return;
    if (!window.matchMedia(`(width >= ${WIDE_SCREEN})`).matches) return;
    box.current
      ?.querySelector('[aria-current], [data-shown="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [shown, visible]);

  const found = filterExtensions(extensions, query);
  return (
    <div className="extension-list">
      <label className="extension-search">
        <span className="sr-only">{SEARCH_LABEL}</span>
        <input
          {...CLARITY_SECRET}
          type="search"
          placeholder={SEARCH_LABEL}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <Icon name="filter" size={14} />
      </label>
      <p role="status" className="sr-only">
        {query.trim() && `${found.length}件`}
      </p>
      <div ref={box} className="extension-groups">
        {GROUPS.map(([group, label]) => {
          const rows = found.filter((extension) => extension.group === group);
          const open = !closed.includes(group);
          const toggle = () =>
            setClosed(
              open
                ? [...closed, group]
                : closed.filter((folder) => folder !== group),
            );
          return (
            <section key={group} data-group={group}>
              <h2>
                <button type="button" aria-expanded={open} onClick={toggle}>
                  <Icon name={open ? "down" : "right"} size={12} />
                  {label}
                  <span className="extension-count">{rows.length}</span>
                </button>
              </h2>
              {/* 閉じてもリンクは残す。検索エンジンがたどれるように、消さずに隠す */}
              <ul hidden={!open}>
                {rows.map((extension) => (
                  <ExtensionRow
                    key={extension.file}
                    extension={extension}
                    current={extension.file === current}
                    shown={extension.file === shown}
                  />
                ))}
                {extensions.every((extension) => extension.group !== group) && (
                  <li className="extension-empty">{EMPTY_NOTE}</li>
                )}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
