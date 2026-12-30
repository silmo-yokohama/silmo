"use client";
// 仕様: SCR-common, SCR-extensions, SCR-terminal, SCR-play, SCR-settings
// 設計: ARC-pages
import { usePathname, useRouter } from "next/navigation";
import { useOffline } from "next/offline";
import {
  useCallback,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  useTransition,
  type MouseEvent,
  type ReactNode,
} from "react";

import { Icon } from "@/components/ui/Icon";
import { countProblems, filesOnlyOn } from "@/domain/branches";
import { formatDateTime } from "@/domain/date-time";
import type { Extension } from "@/domain/extensions";
import {
  BREADCRUMB_ROOT,
  breadcrumb,
  ENTRY_GROUPS,
  entryFolderOf,
  FILES,
  findByPath,
  type Language,
  languageOf,
  titleOf,
  toEntry,
  type ViewMode,
} from "@/domain/files";
import { howToOpen } from "@/domain/link-press";
import { playSource } from "@/domain/play-sources";
import { settingsSource } from "@/domain/settings";
import { SITE_HOST, WORKSPACE } from "@/domain/site";
import {
  addTab,
  type Change,
  closeTab,
  dropTabs,
  frontOf,
  openTab,
  routeOf,
} from "@/domain/tabs";
import { checkoutCommand } from "@/domain/terminal/git";
import type { TerminalData } from "@/domain/terminal/lines";
import { scriptCommand, scriptOf } from "@/domain/terminal/scripts";
import {
  changeViewMode,
  INITIAL_VIEW_MODES,
  viewModeOf,
} from "@/domain/view-modes";

import { BranchList } from "./BranchList";
import { BranchMenu } from "./BranchMenu";
import { ModeSwitch } from "./ModeSwitch";
import { onHistoryMove } from "./on-history-move";
import { ReloadContext } from "./reload";
import { RunButton } from "./RunButton";
import {
  applyAppearance,
  getSettings,
  useSettings,
} from "./settings/settings-store";
import { SettingsView } from "./settings/SettingsView";
import { Sidebar, type SiteLinks } from "./Sidebar";
import { SourceView } from "./SourceView";
import { TabBar } from "./TabBar";
import { StatusSpinner } from "./terminal/Spinner";
import type { TerminalHandle } from "./terminal/Terminal";
import { type Print, PrintContext } from "./terminal/usePrint";
import { TerminalPanel } from "./terminal/TerminalPanel";
import { useKeyboardArea } from "./useKeyboardArea";
import { useMenu } from "./useMenu";
import { useScrollPosition } from "./useScrollPosition";
import { useTerminalOpen } from "./useTerminalOpen";
import { SetViewModeContext, ViewModeContext } from "./view-mode";

/** ない住所を開いたときに、ファイルの名前の代わりに出すもの。ファイルがないので、住所をファイルの名前のようには見せない */
const MISSING = "見つからないファイル";

const TERMINAL_ID = "terminal";

/** ステータスバーに出す、ファイルの種類の名前 */
const LANGUAGES: Record<Language, string> = {
  markdown: "Markdown",
  yaml: "YAML",
  json: "JSON",
  docker: "Dockerfile",
  typescript: "TypeScript",
  text: "Plain Text",
};

type CoverViewProps = {
  file: string;
  mode: ViewMode;
  data: Pick<TerminalData, "sources">;
};

/** 住所のないファイル。プレビューがあるのは設定だけで、遊びのファイルは、いつもソースで見せる */
function CoverView({ file, mode, data }: CoverViewProps) {
  const settings = useSettings();
  const language = languageOf(file);
  if (file === FILES.settings) {
    return mode === "preview" ? (
      <SettingsView />
    ) : (
      <SourceView source={settingsSource(settings)} language={language} />
    );
  }
  const play = playSource(file, data);
  return play && <SourceView {...play} language={language} />;
}

type ProblemCountProps = { errors: number; warnings: number };

/** エラーと警告の数。ふだんは0なので出さない */
function ProblemCount({ errors, warnings }: ProblemCountProps) {
  if (errors + warnings === 0) return null;
  return (
    <span
      className="flex items-center gap-1"
      title={`エラー${errors}件、警告${warnings}件`}
    >
      <Icon name="error" size={12} />
      <span className="sr-only">エラー</span>
      {errors}
      <Icon name="warning" size={12} className="ml-1" />
      <span className="sr-only">警告</span>
      {warnings}
    </span>
  );
}

type Props = {
  /** 全部のファイルと、コマンドの返事に使う中身 */
  data: TerminalData;
  links: SiteLinks;
  /** 拡張機能の一覧に出すもの */
  extensions: readonly Extension[];
  children: ReactNode;
};

/** エディタの枠。ファイルを移っても作り直されないので、タブ、大きさ、表示の切り替え、ターミナルの行が残る */
export function EditorFrame(props: Props) {
  const { links, extensions, children } = props;
  const { build } = props.data;
  /** ブランチ遊び。住所にも控えにも残さないので、読み直すと元に戻る */
  const [branch, setBranch] = useState(props.data.branch);
  const broken = filesOnlyOn(branch);
  const files = [...props.data.files, ...broken];
  const data = { ...props.data, files, branch };
  const router = useRouter();
  const pathname = usePathname();
  const opened = findByPath(files, pathname);
  /** 今の住所のファイル */
  const page = opened?.file ?? MISSING;
  /** その手前に出している、住所のないファイル */
  const [cover, setCover] = useState<string>();
  /** 前に出ているファイル */
  const current = frontOf({ page, cover });

  const [modes, setModes] = useState(INITIAL_VIEW_MODES);
  const mode = viewModeOf(modes, current);
  const setMode = (next: ViewMode) =>
    setModes(changeViewMode(modes, current, next));
  /** 画面に出す、前に出ているファイルの名前 */
  const title = titleOf(current, mode);
  const folder = entryFolderOf(current);
  /** 業務経歴か個人開発が前に出ているときの、まとまりの名前。道筋の代わりに出す */
  const group = folder && ENTRY_GROUPS[folder];
  const [tabs, setTabs] = useState(opened ? [opened.file] : []);
  /** 最後に開くと決めたファイル。移り終わるまでは、前に出ているファイルと違う */
  const [target, setTarget] = useState(current);
  const { menuOpen, setMenuOpen, openButton, closeButton } = useMenu();
  const { box, remember } = useScrollPosition<HTMLDivElement>(
    // 遊びのファイルは、どちらの表示でも同じ中身
    cover === undefined || cover === FILES.settings
      ? `${mode}:${current}`
      : current,
  );

  const panel = useRef<HTMLElement>(null);
  const terminal = useRef<TerminalHandle>(null);
  const terminalButton = useRef<HTMLButtonElement>(null);
  const {
    open: terminalOpen,
    setOpen: setTerminalOpen,
    startedHidden,
  } = useTerminalOpen();
  const keyboard = useKeyboardArea(panel);
  const offline = useOffline();
  const [reloading, startReload] = useTransition();
  /** ファイルを開くのを待っているか */
  const loading = reloading || target !== current;
  const print = useCallback<Print>(
    (lines) => terminal.current?.print(lines),
    [],
  );

  // 画面を描く前のスクリプト（APPEARANCE_SCRIPT）では、上のバーの色までは変えられないので、ここで合わせる
  useLayoutEffect(() => applyAppearance(getSettings()), []);

  // 住所が変わったら、リンクでも戻る・進むでも、そのファイルのタブを出す
  const [seen, setSeen] = useState(pathname);
  if (seen !== pathname) {
    setSeen(pathname);
    setCover(undefined);
    setTarget(page);
    setMenuOpen(false);
    if (opened) setTabs(addTab(tabs, opened.file));
  }

  // 戻る・進むでは、住所が先に変わり、中身はあとから届く。待っている間も、移っている途中として扱う
  const onMove = useEffectEvent(() => {
    const next = findByPath(files, window.location.pathname);
    if (!next) return;
    setMenuOpen(false);
    setTabs((open) => addTab(open, next.file));
    setTarget(next.file);
    // 同じ住所の履歴へ動いたときは、中身が届いたことが分からないので、ここで手前のファイルをどける
    if (window.location.pathname === pathname) setCover(undefined);
  });
  useEffect(() => onHistoryMove(() => onMove()), []);

  /** ファイルの開け閉めは、どこから押しても、ここを通る */
  const change = (next: Change) => {
    setMenuOpen(false);
    setTabs(next.tabs);
    setCover(next.cover);
    setTarget(next.target);
    const route = routeOf(next, pathname);
    if (route) router[route.method](route.path, { scroll: false });
  };

  const tabState = () => ({
    tabs,
    page,
    cover,
    target,
    addressLeft: window.location.pathname !== pathname,
  });

  const hasAddress = (name: string) =>
    files.some(({ file, path }) => file === name && path !== null);

  const openFile = (file: string) =>
    change(openTab(tabState(), file, hasAddress));

  /** スクリプトの▷を押したとき。隠していても、流れるのが見えるようにターミナルを出す */
  const runScript = () => {
    setTerminalOpen(true);
    terminal.current?.run(scriptCommand(current));
  };

  /** ブランチの一覧で選んだとき。隠して始めたら、返事が見えるようにターミナルを出す。今のブランチなら、メニューを閉じるだけ */
  const checkout = (name: string) => {
    setMenuOpen(false);
    if (name === branch) return;
    if (startedHidden) setTerminalOpen(true);
    terminal.current?.run(checkoutCommand(name));
  };

  /** 前に出ているファイルにできること。PC ではタブの右に、スマホでは上のバーに置く */
  const fileAction = (className: "md:hidden" | "max-md:hidden") =>
    scriptOf(current) ? (
      <RunButton onRun={runScript} className={className} />
    ) : (
      <ModeSwitch mode={mode} onChange={setMode} className={className} />
    );

  const closeFile = (file: string) =>
    change(closeTab(tabState(), file, hasAddress));

  /** ブランチを切り替える。前のブランチだけにあったファイルは、タブごと閉じる */
  const switchBranch = (name: string) => {
    setBranch(name);
    const gone = broken.map(({ file }) => file);
    change(dropTabs(tabState(), gone, hasAddress));
  };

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
          {WORKSPACE}
        </p>
        <p className="title-box">
          <Icon name="search" size={12} />
          {WORKSPACE} — {SITE_HOST}
        </p>
        {/* 名前が入りきらないときは、頭の「silmo ›」を上の行へ送って隠す */}
        <p className="flex h-[1lh] min-w-0 flex-1 flex-wrap content-end overflow-hidden font-code text-[13px] text-muted md:hidden">
          <span className="whitespace-pre">{BREADCRUMB_ROOT}</span>
          <span className="min-w-0 truncate text-bright">{group ?? title}</span>
        </p>
        {/* 1件の詳細では、本文の中のタブで切り替える */}
        {!toEntry(current) && fileAction("md:hidden")}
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
              {WORKSPACE}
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
          <Sidebar
            files={files}
            current={current}
            links={links}
            extensions={extensions}
            branches={
              <BranchList data={data} onSwitch={checkout} onOpen={openFile} />
            }
            onOpen={openFile}
          />
        </aside>

        <main className="editor-main" inert={menuOpen}>
          <div className="tab-row">
            <TabBar
              tabs={tabs.flatMap(
                (tab) => files.find(({ file }) => file === tab) ?? [],
              )}
              current={current}
              onOpen={openFile}
              onClose={closeFile}
            />
            {/* PC では、一覧の住所でも本文に1件の詳細を出す */}
            {!group && fileAction("max-md:hidden")}
          </div>
          {!group && <p className="breadcrumb">{breadcrumb(title)}</p>}
          <div
            ref={box}
            role="region"
            aria-label={group ?? title}
            // 中身が長いとき、キーボードだけでも送れるようにする
            tabIndex={0}
            className="editor-pane"
            onScroll={remember}
          >
            {cover !== undefined && (
              <CoverView file={cover} mode={mode} data={data} />
            )}
            {/* 隠しても消さない。フォームに打ちかけの文字を残すため */}
            <div hidden={cover !== undefined}>
              <PrintContext value={print}>
                <ReloadContext value={startReload}>
                  <SetViewModeContext value={setMode}>
                    <ViewModeContext value={viewModeOf(modes, page)}>
                      {children}
                    </ViewModeContext>
                  </SetViewModeContext>
                </ReloadContext>
              </PrintContext>
            </div>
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
              loading,
              offline,
              onOpen: openFile,
              onSwitchBranch: switchBranch,
            }}
          />
        </main>
      </div>

      <footer className="status-bar" inert={menuOpen}>
        <BranchMenu data={data} onSwitch={checkout} onOpen={openFile} />
        <ProblemCount {...countProblems(broken)} />
        <span className="status-commit" title="最後にビルドしたコミット">
          ✓ {build.commit}
        </span>
        <span className="flex-1 max-md:hidden" title="最後にデプロイした日時">
          deployed {formatDateTime(build.deployedAt)}
        </span>
        <div className="flex h-full items-center max-md:ml-auto">
          {startedHidden && !terminalOpen && (
            <StatusSpinner loading={loading} offline={offline} />
          )}
          <button
            ref={terminalButton}
            type="button"
            className="status-button status-terminal flex items-center gap-1"
            aria-expanded={terminalOpen}
            aria-controls={TERMINAL_ID}
            onClick={() => setTerminalOpen(!terminalOpen)}
          >
            {/* 押すと動く向き。PC では、ターミナルが隣にあるので付けない */}
            <Icon
              name="down"
              size={12}
              className={`md:hidden ${terminalOpen ? "" : "rotate-180"}`}
            />
            ターミナル
          </button>
        </div>
        {current !== MISSING && (
          <span className="flex gap-4 max-md:hidden">
            <span>{LANGUAGES[languageOf(current)]}</span>
            <span>UTF-8</span>
          </span>
        )}
      </footer>
    </div>
  );
}
