"use client";
// 仕様: SCR-common, SCR-settings
import Link from "next/link";
import { useState, type CSSProperties } from "react";

import { Icon, type IconName } from "@/components/ui/Icon";
import { ResizeHandle } from "@/components/ui/ResizeHandle";
import { FILES, type SiteFile, toPath } from "@/domain/files";
import { limitTreeWidth, TREE_WIDTH } from "@/domain/tree-width";

import { FileTree } from "./FileTree";

const TREE_ID = "file-tree";

export type SiteLinks = { repository: string; social: string };

function BarLink(props: { icon: IconName; label: string; href: string }) {
  const { icon, label, href } = props;
  const outside = !href.startsWith("/");
  return (
    <Link
      href={href}
      scroll={false}
      title={label}
      className="bar-item"
      {...(outside && { target: "_blank", rel: "noopener noreferrer" })}
    >
      <Icon name={icon} size={22} className="shrink-0 max-md:size-5" />
      {/* PC ではアイコンだけにし、名前は読み上げと、マウスを載せたときに出す */}
      <span className="md:sr-only">{label}</span>
    </Link>
  );
}

type Props = {
  files: readonly SiteFile[];
  current: string;
  links: SiteLinks;
  /** 住所のないファイルを開く */
  onOpen: (file: string) => void;
};

/** アイコン列とツリー。PC では左に並べ、スマホでは同じものをメニューの中に縦に並べる */
export function Sidebar({ files, current, links, onOpen }: Props) {
  const [treeOpen, setTreeOpen] = useState(true);
  const [width, setWidth] = useState(TREE_WIDTH.initial);
  return (
    <>
      <nav aria-label="リンクと設定" className="activity-bar">
        <button
          type="button"
          className="bar-item max-md:hidden"
          title="エクスプローラー"
          aria-label="エクスプローラー"
          aria-expanded={treeOpen}
          aria-controls={TREE_ID}
          onClick={() => setTreeOpen(!treeOpen)}
        >
          <Icon name="files" size={22} />
        </button>
        <BarLink
          icon="repository"
          label="GitHubのリポジトリ"
          href={links.repository}
        />
        <BarLink icon="social" label="X（SNS）" href={links.social} />
        <BarLink
          icon="mail"
          label="お問い合わせ"
          href={toPath(FILES.contact)}
        />
        <button
          type="button"
          className="bar-item md:mt-auto"
          title="設定"
          aria-current={current === FILES.settings ? "page" : undefined}
          onClick={() => onOpen(FILES.settings)}
        >
          <Icon name="settings" size={22} className="shrink-0 max-md:size-5" />
          <span className="md:sr-only">設定</span>
        </button>
      </nav>
      <nav
        id={TREE_ID}
        aria-label="ファイル"
        className="file-tree"
        data-open={treeOpen}
        style={{ "--tree-width": `${width}px` } as CSSProperties}
      >
        <p className="tree-title">エクスプローラー</p>
        <FileTree files={files} current={current} onOpen={onOpen} />
      </nav>
      {treeOpen && (
        <ResizeHandle
          label="ツリーの幅"
          controls={TREE_ID}
          orientation="vertical"
          value={width}
          min={TREE_WIDTH.min}
          max={TREE_WIDTH.max}
          onChange={(size) => setWidth(limitTreeWidth(size, window.innerWidth))}
        />
      )}
    </>
  );
}
