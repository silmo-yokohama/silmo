"use client";
// 仕様: SCR-common, SCR-play
// 設計: ARC-pages
import Link from "next/link";
import { useState } from "react";

import { Icon } from "@/components/ui/Icon";
import { problemBadge } from "@/domain/branches";
import { baseName, SCRIPT_FOLDER, toTree, type SiteFile } from "@/domain/files";

import { FileBadge } from "./FileBadge";

function ProblemBadge({ count }: { count: number }) {
  return (
    <span className="ml-auto pl-2" title={`エラーと警告${count}件`}>
      {problemBadge(count)}
    </span>
  );
}

type RowProps = {
  item: SiteFile;
  current: string;
  /** 住所のないファイルを開く。住所のあるものはリンクなので、枠が受け取る */
  onOpen: (file: string) => void;
};

function FileRow({ item, current, onOpen }: RowProps) {
  const { file, path, label } = item;
  const content = (
    <>
      <FileBadge file={file} />
      <span className="truncate">{baseName(file)}</span>
    </>
  );
  const row = {
    className: "tree-row",
    "aria-current": file === current ? ("page" as const) : undefined,
  };
  if (path !== null) {
    return (
      <li>
        <Link href={path} scroll={false} title={label} {...row}>
          {content}
        </Link>
      </li>
    );
  }
  const problems = item.problems?.length ?? 0;
  return (
    <li>
      <button
        type="button"
        data-problem={problems > 0}
        onClick={() => onOpen(file)}
        {...row}
      >
        {content}
        {problems > 0 && <ProblemBadge count={problems} />}
      </button>
    </li>
  );
}

type Props = Omit<RowProps, "item"> & { files: readonly SiteFile[] };

/** ファイルのツリー。フォルダは押すと開け閉めできる */
export function FileTree({ files, ...row }: Props) {
  // 読んでほしいファイル（docs/）は開いておき、遊びは、見つけた人が開くものにする
  const [closed, setClosed] = useState<readonly string[]>([SCRIPT_FOLDER]);
  return (
    <ul className="pb-4 font-code text-[13px] md:text-[12.5px]">
      {toTree(files).map((node) => {
        if (node.type === "file") {
          const { item } = node;
          return <FileRow key={item.file} item={item} {...row} />;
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
                <FileRow key={item.file} item={item} {...row} />
              ))}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}
