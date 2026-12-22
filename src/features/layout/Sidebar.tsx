'use client';
// 仕様: SCR-common
import Link from 'next/link';
import { useState } from 'react';

import { Icon, type IconName } from '@/components/ui/Icon';
import { baseName, toHref, toTree, type SiteFile } from '@/domain/files';
import { SETTINGS_FILE } from '@/domain/settings';
import { SCRIPT_FOLDER } from '@/domain/terminal/scripts';

import { FileBadge } from './FileBadge';

export type SiteLinks = { repository: string; social: string };

type TreeProps = {
  files: readonly SiteFile[];
  current: string;
  onOpen: (file: string) => void;
};

function FileRow({ item, current, onOpen }: Omit<TreeProps, 'files'> & { item: SiteFile }) {
  const content = (
    <>
      <FileBadge file={item.file} />
      <span className="truncate">{baseName(item.file)}</span>
    </>
  );
  const selected = item.file === current;
  if (item.path === null) {
    return (
      <button
        type="button"
        className="tree-row"
        data-problem={item.problems && true}
        aria-current={selected ? 'page' : undefined}
        onClick={() => onOpen(item.file)}
      >
        {content}
        {item.problems && (
          <span className="ml-auto pl-2" title={`エラーと警告 ${item.problems.length}件`}>
            {item.problems.length > 9 ? '9+' : item.problems.length}
          </span>
        )}
      </button>
    );
  }
  return (
    <Link
      href={toHref(item.path)}
      scroll={false}
      title={item.label}
      className="tree-row"
      aria-current={selected ? 'page' : undefined}
    >
      {content}
    </Link>
  );
}

function FileTree({ files, ...row }: TreeProps) {
  // カンプに合わせて、_script は閉じておく。遊びは、見つけた人が開くもの
  const [closed, setClosed] = useState<string[]>([SCRIPT_FOLDER]);
  return (
    <ul className="font-code text-[13px] md:text-[12.5px]">
      {toTree(files).map((node) => {
        if (node.type === 'file') {
          return (
            <li key={node.item.file}>
              <FileRow item={node.item} {...row} />
            </li>
          );
        }
        const open = !closed.includes(node.name);
        return (
          <li key={node.name}>
            <button
              type="button"
              className="tree-row tree-folder"
              aria-expanded={open}
              onClick={() =>
                setClosed((prev) =>
                  open ? [...prev, node.name] : prev.filter((name) => name !== node.name),
                )
              }
            >
              <Icon name={open ? 'down' : 'right'} size={12} className="shrink-0 text-ink" />
              {node.name}
            </button>
            {/* 閉じてもリンクは残す。検索エンジンがたどれるように、消さずに隠す */}
            <ul hidden={!open} className="tree-children">
              {node.children.map((item) => (
                <li key={item.file}>
                  <FileRow item={item} {...row} />
                </li>
              ))}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}

function BarLink(props: { icon: IconName; label: string; href: string; external?: boolean }) {
  const { icon, label, href, external = false } = props;
  const content = (
    <>
      <Icon name={icon} size={22} className="shrink-0 max-md:size-5" />
      <span className="md:sr-only">{label}</span>
    </>
  );
  const shared = { className: 'bar-item', title: label };
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" {...shared}>
      {content}
    </a>
  ) : (
    <Link href={href} scroll={false} {...shared}>
      {content}
    </Link>
  );
}

type Props = TreeProps & {
  links: SiteLinks;
  treeOpen: boolean;
  onToggleTree: () => void;
};

/** アイコン列とツリー。PC では左に並べ、スマホでは同じものをメニューとして重ねる */
export function Sidebar({ links, treeOpen, onToggleTree, ...tree }: Props) {
  return (
    <>
      <nav aria-label="リンク" className="activity-bar">
        <button
          type="button"
          className="bar-item max-md:hidden"
          title="エクスプローラー"
          aria-label="エクスプローラー"
          aria-expanded={treeOpen}
          aria-controls="file-tree"
          onClick={onToggleTree}
        >
          <Icon name="files" size={22} />
        </button>
        <BarLink icon="repository" label="GitHubのリポジトリ" href={links.repository} external />
        <BarLink icon="social" label="X（SNS）" href={links.social} external />
        <BarLink icon="mail" label="お問い合わせ" href={toHref('/contact')} />
        <button
          type="button"
          className="bar-item md:mt-auto"
          title="設定"
          aria-current={tree.current === SETTINGS_FILE ? 'page' : undefined}
          onClick={() => tree.onOpen(SETTINGS_FILE)}
        >
          <Icon name="settings" size={22} className="shrink-0 max-md:size-5" />
          <span className="md:sr-only">設定</span>
        </button>
      </nav>
      <nav id="file-tree" aria-label="ファイル" className="file-tree" hidden={!treeOpen}>
        <p className="px-4 pt-3 pb-1.5 text-[11px] tracking-wider text-muted md:px-5 md:py-2.5">
          エクスプローラー
        </p>
        <FileTree {...tree} />
      </nav>
    </>
  );
}
