"use client";
// 仕様: SCR-common
// 設計: ARC-pages
import { usePathname, useRouter } from "next/navigation";
import { useState, type MouseEvent, type ReactNode } from "react";

import { Icon } from "@/components/ui/Icon";
import { formatDateTime } from "@/domain/date-time";
import { findByPath, languageOf, type SiteFile } from "@/domain/files";
import { addTab, closeTab } from "@/domain/tabs";

import { ModeSwitch } from "./ModeSwitch";
import { Sidebar, type SiteLinks } from "./Sidebar";
import { TabBar } from "./TabBar";
import { useMenu } from "./useMenu";
import { useScrollPosition } from "./useScrollPosition";
import { ViewModeContext, type ViewMode } from "./view-mode";

const LANGUAGES = { markdown: "Markdown", yaml: "YAML" };

type Props = {
  files: readonly SiteFile[];
  links: SiteLinks;
  /** 組み立てたときの実際の値。`deployedAt` は ISO 8601 の日時 */
  build: { commit: string; deployedAt: string };
  children: ReactNode;
};

/** 押されたリンクのうち、枠で開くもの。新しいタブで開くなど、ブラウザに任せるものは `null` */
function pressedLink(event: MouseEvent): HTMLAnchorElement | null {
  const { button, metaKey, ctrlKey, shiftKey, altKey, target } = event;
  if (button !== 0 || metaKey || ctrlKey || shiftKey || altKey) return null;
  const link = target instanceof Element ? target.closest("a") : null;
  if (!link || link.target === "_blank") return null;
  return link.origin === window.location.origin ? link : null;
}

/** エディタの枠。ファイルを移っても作り直されないので、タブ、大きさ、表示の切り替えが残る */
export function EditorFrame({ files, links, build, children }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const opened = findByPath(files, pathname);
  /** 前に出ているファイル。ない住所では、その住所をそのまま名前にする */
  const current = opened?.file ?? pathname.slice(1);

  const [mode, setMode] = useState<ViewMode>("preview");
  const [tabs, setTabs] = useState(opened ? [opened.file] : []);
  const { menuOpen, setMenuOpen, openButton, closeButton } = useMenu();
  const { box, remember } = useScrollPosition<HTMLDivElement>(
    `${mode}:${current}`,
  );

  // 住所が変わったら、リンクでも戻る・進むでも、そのファイルのタブを出す
  const [seen, setSeen] = useState(current);
  if (seen !== current) {
    setSeen(current);
    if (opened) setTabs(addTab(tabs, opened.file));
  }

  /** ファイルを開く。どこから開いても、ここを通る */
  const openFile = (item: SiteFile) => {
    setMenuOpen(false);
    if (item.file !== current) router.push(item.path, { scroll: false });
  };

  const openLink = (event: MouseEvent) => {
    const link = pressedLink(event);
    const item = link && findByPath(files, link.pathname);
    if (!item) return;
    event.preventDefault();
    openFile(item);
  };

  const close = (file: string) => {
    const next = closeTab(tabs, current, file);
    setTabs(next.tabs);
    const item = files.find((candidate) => candidate.file === next.current);
    if (item) openFile(item);
  };

  return (
    <div className="editor-frame" onClickCapture={openLink}>
      <header className="title-bar" inert={menuOpen}>
        <button
          ref={openButton}
          type="button"
          className="icon-button md:hidden"
          aria-label="メニューを開く"
          aria-expanded={menuOpen}
          aria-controls="sidebar"
          onClick={() => setMenuOpen(true)}
        >
          <Icon name="menu" size={22} />
        </button>
        <p className="flex items-center gap-2 font-code font-semibold text-bright max-md:hidden">
          <Icon name="brand" className="text-link" />
          silmo
        </p>
        <p className="title-box">
          <Icon name="search" size={12} />
          silmo — silmo.jp
        </p>
        <p className="min-w-0 flex-1 truncate font-code text-[13px] text-muted md:hidden">
          silmo › <span className="text-bright">{current}</span>
        </p>
        <ModeSwitch
          mode={mode}
          onChange={setMode}
          className="pr-1.5 md:hidden"
        />
      </header>

      <div className="editor-body">
        <div
          className="menu-backdrop"
          data-open={menuOpen}
          onClick={() => setMenuOpen(false)}
        />
        <aside id="sidebar" className="sidebar" data-open={menuOpen}>
          <div className="menu-head">
            <span className="flex-1 font-code font-semibold text-bright">
              silmo
            </span>
            <button
              ref={closeButton}
              type="button"
              className="icon-button"
              aria-label="メニューを閉じる"
              onClick={() => setMenuOpen(false)}
            >
              <Icon name="close" size={20} />
            </button>
          </div>
          <Sidebar files={files} current={current} links={links} />
        </aside>

        <main className="editor-main" inert={menuOpen}>
          <div className="tab-row">
            <TabBar
              tabs={tabs.flatMap(
                (tab) => files.find(({ file }) => file === tab) ?? [],
              )}
              current={current}
              onClose={close}
            />
            <ModeSwitch
              mode={mode}
              onChange={setMode}
              className="pr-3 pl-2 max-md:hidden"
            />
          </div>
          <p className="breadcrumb">
            {["silmo", ...current.split("/")].join(" › ")}
          </p>
          <div
            ref={box}
            role="region"
            aria-label={current}
            // 中身が長いとき、キーボードだけでも送れるようにする
            tabIndex={0}
            className="editor-pane"
            onScroll={remember}
          >
            <ViewModeContext value={mode}>{children}</ViewModeContext>
          </div>
          {/* ターミナル（SCR-terminal）の置き場所 */}
          <section aria-label="ターミナル" tabIndex={0} className="panel">
            <h2 className="panel-title">ターミナル</h2>
          </section>
        </main>
      </div>

      <footer className="status-bar" inert={menuOpen}>
        <span title="最後にビルドしたコミット">✓ {build.commit}</span>
        <span className="flex-1 max-md:hidden" title="最後にデプロイした日時">
          deployed {formatDateTime(build.deployedAt)}
        </span>
        {opened && (
          <span className="flex gap-4 max-md:hidden">
            <span>{LANGUAGES[languageOf(opened.file)]}</span>
            <span>UTF-8</span>
          </span>
        )}
      </footer>
    </div>
  );
}
