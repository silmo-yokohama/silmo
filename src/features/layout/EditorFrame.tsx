"use client";
// 仕様: SCR-common, SCR-terminal
// 設計: ARC-pages
import { usePathname, useRouter } from "next/navigation";
import { useOffline } from "next/offline";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useTransition,
  type MouseEvent,
  type ReactNode,
} from "react";

import { Icon } from "@/components/ui/Icon";
import { formatDateTime } from "@/domain/date-time";
import {
  BREADCRUMB_ROOT,
  breadcrumb,
  findByPath,
  languageOf,
  toPath,
} from "@/domain/files";
import { howToOpen } from "@/domain/link-press";
import { SITE_HOST } from "@/domain/site";
import { addTab, closeTab, openTab, type Change } from "@/domain/tabs";
import type { TerminalData } from "@/domain/terminal/lines";

import { ModeSwitch } from "./ModeSwitch";
import { ReloadContext } from "./reload";
import { Sidebar, type SiteLinks } from "./Sidebar";
import { TabBar } from "./TabBar";
import { type Print, PrintContext } from "./terminal/usePrint";
import { TerminalPanel } from "./terminal/TerminalPanel";
import { useKeyboardArea } from "./useKeyboardArea";
import { useMenu } from "./useMenu";
import { useScrollPosition } from "./useScrollPosition";
import { ViewModeContext, type ViewMode } from "./view-mode";

/** ない住所を開いたときに、ファイルの名前の代わりに出すもの。ファイルがないので、住所をファイルの名前のようには見せない */
const MISSING = "見つからないファイル";

const TERMINAL_ID = "terminal";

const LANGUAGES = { markdown: "Markdown", yaml: "YAML" };

type Props = {
  /** 全部のファイルと、コマンドの返事に使う中身 */
  data: TerminalData;
  links: SiteLinks;
  children: ReactNode;
};

/** エディタの枠。ファイルを移っても作り直されないので、タブ、大きさ、表示の切り替え、ターミナルの行が残る */
export function EditorFrame({ data, links, children }: Props) {
  const { files, build } = data;
  const router = useRouter();
  const pathname = usePathname();
  const opened = findByPath(files, pathname);
  /** 前に出ているファイル */
  const current = opened?.file ?? MISSING;

  const [mode, setMode] = useState<ViewMode>("preview");
  const [tabs, setTabs] = useState(opened ? [opened.file] : []);
  /** 最後に開くと決めたファイル。移り終わるまでは、前に出ているファイルと違う */
  const [target, setTarget] = useState(current);
  const { menuOpen, setMenuOpen, openButton, closeButton } = useMenu();
  const { box, remember } = useScrollPosition<HTMLDivElement>(
    `${mode}:${current}`,
  );

  const panel = useRef<HTMLElement>(null);
  const terminal = useRef<{ print: Print }>(null);
  const terminalButton = useRef<HTMLButtonElement>(null);
  const [terminalOpen, setTerminalOpen] = useState(true);
  const keyboard = useKeyboardArea(panel);
  const offline = useOffline();
  const [reloading, startReload] = useTransition();
  const print = useCallback<Print>(
    (lines) => terminal.current?.print(lines),
    [],
  );

  // 住所が変わったら、リンクでも戻る・進むでも、そのファイルのタブを出す
  const [seen, setSeen] = useState(current);
  if (seen !== current) {
    setSeen(current);
    setTarget(current);
    setMenuOpen(false);
    if (opened) setTabs(addTab(tabs, opened.file));
  }

  // 戻る・進むでは、住所が先に変わり、中身はあとから届く。待っている間も、移っている途中として扱う
  useEffect(() => {
    const onMove = () => {
      const next = findByPath(files, window.location.pathname);
      if (!next) return;
      setMenuOpen(false);
      setTabs((open) => addTab(open, next.file));
      setTarget(next.file);
    };
    window.addEventListener("popstate", onMove);
    return () => window.removeEventListener("popstate", onMove);
  }, [files, setMenuOpen]);

  /** ファイルの開け閉めは、どこから押しても、ここを通る */
  const change = ({ move, ...next }: Change) => {
    setMenuOpen(false);
    setTabs(next.tabs);
    setTarget(next.target);
    if (move !== "none") router[move](toPath(next.target), { scroll: false });
  };

  const tabState = () => ({
    tabs,
    current,
    target,
    addressLeft: window.location.pathname !== pathname,
  });

  const openFile = (file: string) => change(openTab(tabState(), file));

  const openLink = (event: MouseEvent) => {
    const pressed = event.target;
    const link = pressed instanceof Element ? pressed.closest("a") : null;
    if (!link) return;
    const item = findByPath(files, link.pathname);
    const how = howToOpen(event, link, {
      origin: window.location.origin,
      listed: item !== undefined,
    });
    if (how === "browser") return;
    event.preventDefault();
    if (item) openFile(item.file);
    else window.location.assign(link.href);
  };

  return (
    <div
      className="editor-frame"
      data-keyboard={keyboard !== null}
      style={keyboard ?? undefined}
      onClickCapture={openLink}
    >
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
          silmo — {SITE_HOST}
        </p>
        <p className="min-w-0 flex-1 truncate font-code text-[13px] text-muted md:hidden">
          {BREADCRUMB_ROOT}
          <span className="text-bright">{current}</span>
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
              onClose={(file) => change(closeTab(tabState(), file))}
            />
            <ModeSwitch
              mode={mode}
              onChange={setMode}
              className="pr-3 pl-2 max-md:hidden"
            />
          </div>
          <p className="breadcrumb">{breadcrumb(current)}</p>
          <div
            ref={box}
            role="region"
            aria-label={current}
            // 中身が長いとき、キーボードだけでも送れるようにする
            tabIndex={0}
            className="editor-pane"
            onScroll={remember}
          >
            <PrintContext value={print}>
              <ReloadContext value={startReload}>
                <ViewModeContext value={mode}>{children}</ViewModeContext>
              </ReloadContext>
            </PrintContext>
          </div>
          <TerminalPanel
            id={TERMINAL_ID}
            panel={panel}
            body={box}
            open={terminalOpen}
            onHide={() => {
              setTerminalOpen(false);
              // 押したボタンも隠れるので、また出せるボタンへ移す
              terminalButton.current?.focus();
            }}
            terminal={{
              ref: terminal,
              data,
              target,
              loading: reloading || target !== current,
              offline,
              onOpen: openFile,
            }}
          />
        </main>
      </div>

      <footer className="status-bar" inert={menuOpen}>
        <span title="最後にビルドしたコミット">✓ {build.commit}</span>
        <span className="flex-1 max-md:hidden" title="最後にデプロイした日時">
          deployed {formatDateTime(build.deployedAt)}
        </span>
        <button
          ref={terminalButton}
          type="button"
          className="status-button max-md:ml-auto"
          aria-expanded={terminalOpen}
          aria-controls={TERMINAL_ID}
          onClick={() => setTerminalOpen(!terminalOpen)}
        >
          ターミナル
        </button>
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
