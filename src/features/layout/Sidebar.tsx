"use client";
// 仕様: SCR-common, SCR-extensions, SCR-play, SCR-settings
import Link from "next/link";
import {
  type CSSProperties,
  type ReactNode,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { BrandLogo } from "@/components/ui/BrandLogo";
import { Icon, type IconName } from "@/components/ui/Icon";
import { ResizeHandle } from "@/components/ui/ResizeHandle";
import { type Extension, firstOf } from "@/domain/extensions";
import { FILES, type SiteFile, toEntry } from "@/domain/files";
import { SIDE_VIEWS, type SideView, sideViewFor } from "@/domain/side-view";
import { limitSideWidth, SIDE_WIDTH } from "@/domain/side-width";

import { ExtensionList, OPEN_ROW } from "./extensions/ExtensionList";
import { FileTree } from "./FileTree";

const PANEL_ID = "side-panel";

/** 画面ごとのアイコンと名前。画面を足して、ここに書き忘れると、型の検査で落ちる */
const LOOKS: Record<SideView, { icon: IconName; label: string }> = {
  explorer: { icon: "files", label: "エクスプローラー" },
  extensions: { icon: "extensions", label: "拡張機能" },
  branches: { icon: "branches", label: "ブランチ" },
};

/** 左の列に出せるもの */
const VIEWS = SIDE_VIEWS.map((name) => ({ name, ...LOOKS[name] }));

export type SiteLinks = { repository: string; social: string };

/** 外のサイトを開くアイコン */
function BarLink(props: { icon: ReactNode; label: string; href: string }) {
  const { icon, label, href } = props;
  return (
    <Link
      href={href}
      title={label}
      className="bar-item"
      target="_blank"
      rel="noopener noreferrer"
    >
      {icon}
      {/* アイコンだけを見せ、名前は読み上げと、マウスを載せたときに出す */}
      <span className="sr-only">{label}</span>
    </Link>
  );
}

type Props = {
  files: readonly SiteFile[];
  extensions: readonly Extension[];
  current: string;
  links: SiteLinks;
  /** ブランチの一覧と、経歴のログ */
  branches: ReactNode;
  /** 住所のないファイルを開く */
  onOpen: (file: string) => void;
};

/** アイコン列と左の列。PC では左に並べ、スマホでは同じものをメニューの中で上下に並べる */
export function Sidebar(props: Props) {
  const { files, extensions, current, links, branches, onOpen } = props;
  const [open, setOpen] = useState(true);
  const [width, setWidth] = useState(SIDE_WIDTH.initial);
  const [view, setView] = useState(() => sideViewFor(current, "explorer"));

  // ほかのファイルが前に出たら、左の列に出す画面も選び直す
  const [seen, setSeen] = useState(current);
  if (seen !== current) {
    setSeen(current);
    setView(sideViewFor(current, view));
  }

  const panel = useRef<HTMLDivElement>(null);
  // 戻る・進むで左の列が切り替わり、選んでいた行が隠れたら、開いているファイルの行へフォーカスを移す
  useLayoutEffect(() => {
    if (!document.activeElement?.closest(".side-view[hidden]")) return;
    panel.current
      ?.querySelector<HTMLElement>(`.side-view:not([hidden]) ${OPEN_ROW}`)
      ?.focus();
  }, [view]);

  /** 本文に出ている1件。一覧の住所では、PC の本文に出す1件目 */
  const shown = toEntry(current) ? current : firstOf(extensions, current)?.file;

  const pick = (name: SideView) => {
    setOpen(name === view ? !open : true);
    setView(name);
  };
  return (
    <>
      <nav aria-label="リンクと設定" className="activity-bar">
        {VIEWS.map(({ name, icon, label }) => (
          <button
            key={name}
            type="button"
            className="bar-item max-md:hidden"
            title={label}
            aria-label={label}
            aria-expanded={open && view === name}
            aria-controls={PANEL_ID}
            onClick={() => pick(name)}
          >
            <Icon name={icon} size={name === "extensions" ? 24 : 22} />
          </button>
        ))}
        <BarLink
          icon={<BrandLogo name="x" size={19} />}
          label="X（SNS）"
          href={links.social}
        />
        <button
          type="button"
          className="bar-item md:mt-auto"
          title="設定"
          aria-current={current === FILES.settings ? "page" : undefined}
          onClick={() => onOpen(FILES.settings)}
        >
          <Icon name="settings" size={22} />
          <span className="sr-only">設定</span>
        </button>
      </nav>
      <div
        ref={panel}
        id={PANEL_ID}
        className="side-panel"
        data-open={open}
        style={{ "--side-width": `${width}px` } as CSSProperties}
      >
        <div role="group" aria-label="メニューの中身" className="side-switch">
          {VIEWS.map(({ name, icon, label }) => (
            <button
              key={name}
              type="button"
              aria-pressed={view === name}
              onClick={() => setView(name)}
            >
              <Icon name={icon} size={18} />
              {label}
            </button>
          ))}
        </div>
        {VIEWS.map(({ name, label }) => (
          // 出していない画面も、リンクと絞り込みの文字を残すために、消さずに隠す
          <nav
            key={name}
            aria-label={label}
            className="side-view"
            hidden={view !== name}
          >
            <p className="side-title">{label}</p>
            {name === "explorer" && (
              <FileTree files={files} current={current} onOpen={onOpen} />
            )}
            {name === "extensions" && (
              <ExtensionList
                extensions={extensions}
                current={current}
                shown={shown}
                visible={open && view === name}
              />
            )}
            {/* 検索エンジンにたどらせるリンクも、打った文字もないので、出している間だけ作る */}
            {name === "branches" && view === name && (
              <div className="branch-panel">
                <Link
                  href={links.repository}
                  className="branch-repository"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <BrandLogo name="github" size={18} />
                  <span className="min-w-0 flex-1 truncate">
                    GitHubのリポジトリ
                  </span>
                  <Icon name="link" size={14} className="shrink-0" />
                </Link>
                {branches}
              </div>
            )}
          </nav>
        ))}
      </div>
      {open && (
        <ResizeHandle
          label="左の列の幅"
          controls={PANEL_ID}
          orientation="vertical"
          value={width}
          min={SIDE_WIDTH.min}
          max={SIDE_WIDTH.max}
          onChange={(size) => setWidth(limitSideWidth(size, window.innerWidth))}
        />
      )}
    </>
  );
}
