"use client";
// 仕様: SCR-common, SCR-extensions, SCR-settings
import Link from "next/link";
import { useCallback, useEffect, useRef } from "react";

import { Icon } from "@/components/ui/Icon";
import {
  entryFolderOf,
  type SiteFile,
  tabNameOf,
  titleOf,
} from "@/domain/files";
import { isClosable } from "@/domain/tabs";

import { FileBadge } from "./FileBadge";

type Props = {
  tabs: readonly SiteFile[];
  current: string;
  /** 住所のないファイルを開く。住所のあるものはリンクなので、枠が受け取る */
  onOpen: (file: string) => void;
  onClose: (file: string) => void;
};

/** 開いているファイルのタブ。入りきらないときは横に送る */
export function TabBar({ tabs, current, onOpen, onClose }: Props) {
  const active = useRef<HTMLElement>(null);
  /** リンクとボタンの、どちらにも付ける */
  const setActive = useCallback((element: HTMLElement | null) => {
    active.current = element;
  }, []);
  const closed = useRef(false);
  const names = tabs.map(({ file }) => file);

  useEffect(() => {
    if (!active.current) return;
    // 開いたタブが端に隠れていたら、見える所まで送る
    active.current.parentElement?.scrollIntoView({
      block: "nearest",
      inline: "nearest",
    });
    // × は押すと消えるので、キーボードで続けられるように、前に出たタブへフォーカスを移す
    // 待っている間に、見る人がほかの所を選んでいたら奪わない
    if (closed.current && document.activeElement === document.body) {
      active.current.focus();
    }
    closed.current = false;
  }, [tabs.length, current]);

  return (
    <ul
      aria-label="開いているファイル"
      className="tab-bar"
      // 縦のホイールしかないマウスでも、隠れたタブへ送れるようにする
      onWheel={(event) => (event.currentTarget.scrollLeft += event.deltaY)}
    >
      {tabs.map((tab) => {
        const { file, path } = tab;
        const selected = file === current;
        /** 読み上げで伝える名前。同じ名前のファイルを取り違えないように、フォルダも付ける */
        const full = entryFolderOf(file) ? tabNameOf(tab) : titleOf(file);
        const name = {
          ref: selected ? setActive : null,
          className: "tab-name",
          "aria-current": selected ? ("page" as const) : undefined,
          children: (
            <>
              <FileBadge file={file} />
              <span className="max-w-64 truncate">{tabNameOf(tab)}</span>
            </>
          ),
        };
        return (
          <li key={file} className="tab" data-active={selected}>
            {path === null ? (
              <button type="button" onClick={() => onOpen(file)} {...name} />
            ) : (
              <Link href={path} scroll={false} {...name} />
            )}
            {isClosable(names, file) && (
              <button
                type="button"
                className="tab-close"
                // ファイルの名前のあとだけ、区切りが分かるように空ける
                aria-label={`${full}${full === file ? " " : ""}を閉じる`}
                onClick={() => {
                  closed.current = true;
                  onClose(file);
                }}
              >
                <Icon name="close" size={14} />
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
