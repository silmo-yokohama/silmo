"use client";
// 仕様: SCR-common
// 設計: ARC-pages
import Link from "next/link";
import { useState } from "react";

import { Icon } from "@/components/ui/Icon";
import { baseName, toTree, type SiteFile } from "@/domain/files";

import { FileBadge } from "./FileBadge";

function FileRow({ item, current }: { item: SiteFile; current: string }) {
  return (
    <li>
      <Link
        href={item.path}
        scroll={false}
        title={item.label}
        className="tree-row"
        aria-current={item.file === current ? "page" : undefined}
      >
        <FileBadge file={item.file} />
        <span className="truncate">{baseName(item.file)}</span>
      </Link>
    </li>
  );
}

type Props = { files: readonly SiteFile[]; current: string };

/** ファイルのツリー。フォルダは押すと開け閉めできる */
export function FileTree({ files, current }: Props) {
  const [closed, setClosed] = useState<readonly string[]>([]);
  return (
    <ul className="font-code text-[13px] md:text-[12.5px]">
      {toTree(files).map((node) => {
        if (node.type === "file") {
          const { item } = node;
          return <FileRow key={item.file} item={item} current={current} />;
        }
        const { name, children } = node;
        const open = !closed.includes(name);
        const toggle = () =>
          setClosed(
            open ? [...closed, name] : closed.filter((item) => item !== name),
          );
        return (
          <li key={name}>
            <button
              type="button"
              className="tree-row tree-folder"
              aria-expanded={open}
              onClick={toggle}
            >
              <Icon
                name={open ? "down" : "right"}
                size={12}
                className="shrink-0 text-ink"
              />
              {name}
            </button>
            {/* 閉じてもリンクは残す。検索エンジンがたどれるように、消さずに隠す */}
            <ul hidden={!open} className="tree-children">
              {children.map((item) => (
                <FileRow key={item.file} item={item} current={current} />
              ))}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}
