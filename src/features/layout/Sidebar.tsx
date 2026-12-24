"use client";
// 仕様: SCR-common, SCR-extensions, SCR-settings
import Link from "next/link";
import {
  type CSSProperties,
  type ReactNode,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { Icon, type IconName } from "@/components/ui/Icon";
import { ResizeHandle } from "@/components/ui/ResizeHandle";
import { XLogo } from "@/components/ui/XLogo";
import { type Extension, firstOf } from "@/domain/extensions";
import { entryFolderOf, FILES, type SiteFile, toEntry } from "@/domain/files";
import { limitSideWidth, SIDE_WIDTH } from "@/domain/side-width";

import { ExtensionList, OPEN_ROW } from "./extensions/ExtensionList";
import { FileTree } from "./FileTree";

const PANEL_ID = "side-panel";

/** 左の列に出せるもの。アイコン列にも、この順に並べる */
const VIEWS = [
  { name: "explorer", icon: "files", label: "エクスプローラー" },
  { name: "extensions", icon: "extensions", label: "拡張機能" },
] as const satisfies { name: string; icon: IconName; label: string }[];
type ViewName = (typeof VIEWS)[number]["name"];

/** そのファイルが並んでいるほう。設定は、どちらにも並ばない */
function viewOf(file: string): ViewName | undefined {
  if (file === FILES.settings) return undefined;
  return entryFolderOf(file) ? "extensions" : "explorer";
}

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
      {/* PC ではアイコンだけにし、名前は読み上げと、マウスを載せたときに出す */}
      <span className="md:sr-only">{label}</span>
    </Link>
  );
}

type Props = {
  files: readonly SiteFile[];
  extensions: readonly Extension[];
  current: string;
  links: SiteLinks;
  /** 住所のないファイルを開く */
  onOpen: (file: string) => void;
};

/** アイコン列と左の列。PC では左に並べ、スマホでは同じものをメニューの中に縦に並べる */
export function Sidebar(props: Props) {
  const { files, extensions, current, links, onOpen } = props;
  const [open, setOpen] = useState(true);
  const [width, setWidth] = useState(SIDE_WIDTH.initial);
  const [view, setView] = useState(viewOf(current) ?? "explorer");

  // ほかのファイルが前に出たら、そのファイルが並んでいるほうを出す
  const [seen, setSeen] = useState(current);
  if (seen !== current) {
    setSeen(current);
    setView(viewOf(current) ?? view);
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

  const pick = (name: ViewName) => {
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
          icon={
            <Icon
              name="repository"
              size={22}
              className="shrink-0 max-md:size-5"
            />
          }
          label="GitHubのリポジトリ"
          href={links.repository}
        />
        <BarLink
          icon={
            <XLogo size={19} className="shrink-0 text-bright max-md:size-5" />
          }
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
          <Icon name="settings" size={22} className="shrink-0 max-md:size-5" />
          <span className="md:sr-only">設定</span>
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
          // 出していないほうも、リンクと絞り込みの文字を残すために、消さずに隠す
          <nav
            key={name}
            aria-label={label}
            className="side-view"
            hidden={view !== name}
          >
            <p className="side-title">{label}</p>
            {name === "explorer" ? (
              <FileTree files={files} current={current} onOpen={onOpen} />
            ) : (
              <ExtensionList
                extensions={extensions}
                current={current}
                shown={shown}
                visible={open && view === name}
              />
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
