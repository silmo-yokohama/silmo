'use client';
// 仕様: SCR-common
import { usePathname, useRouter } from 'next/navigation';
import { useOffline } from 'next/offline';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useTransition,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from 'react';

import { filesOnlyOn } from '@/domain/branches';
import { Icon } from '@/components/ui/Icon';
import { Markdown } from '@/components/ui/markdown/Markdown';
import { countProblems, EDITOR_BASE, fromPathname, languageOf, toHref } from '@/domain/files';
import { FIXED_SOURCES } from '@/domain/fixed-sources';
import { SETTINGS_FILE, settingsSource } from '@/domain/settings';
import { formatDateTime } from '@/domain/terminal/commands';
import type { TerminalData } from '@/domain/terminal/lines';
import { scriptCommand, scriptOf } from '@/domain/terminal/scripts';

import { BranchMenu } from './BranchMenu';
import {
  ReportFailureContext,
  ShowDeliveryContext,
  ViewModeContext,
  type ShowDelivery,
  type ViewMode,
} from './editor-context';
import { ModeSwitch } from './ModeSwitch';
import { readSource } from './read-source';
import { ResizeHandle } from './ResizeHandle';
import { applyAppearance, getSettings, useSettings } from './settings-store';
import { SettingsView } from './SettingsView';
import { Sidebar, type SiteLinks } from './Sidebar';
import { SourceView } from './SourceView';
import { TabBar } from './TabBar';
import { Terminal, type Failure, type TerminalHandle } from './Terminal';
import { useKeyboardArea } from './useKeyboardArea';

/** ツリーの幅（px）。最初の幅はカンプに合わせ、下は README.md の名前が切れない所まで */
const TREE = { initial: 260, min: 160, max: 480 };
/**
 * ターミナルの高さ（px）。最初の高さと、打つ行が残る一番低い高さは、画面の幅や文字の大きさで変わるので CSS に置く。
 * ここの `min` は、読み上げに伝える目安（PC で文字が一番小さいとき）
 */
const TERMINAL = { initial: 300, min: 110, max: 640 };
/** 本文が見えなくならないように、画面の上に残す高さ（px） */
const EDITOR_MIN = 200;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

type Props = {
  /** 全部のファイルと、コマンドの返事に使う中身 */
  data: Omit<TerminalData, 'branch'>;
  /** ターミナルが起動したときのひとこと */
  motd: string[];
  /** 住所のないファイルのうち、データから作るものの中身 */
  virtualSources: Record<string, string>;
  links: SiteLinks;
  children: ReactNode;
};

/** 開くのを枠が引き受けてよいリンク。新しいタブで開くなど、ブラウザに任せるものは `null` */
function linkedPath(event: MouseEvent): string | null {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return null;
  }
  const link = event.target instanceof Element ? event.target.closest('a') : null;
  if (!link || link.target === '_blank' || link.origin !== window.location.origin) return null;
  const { pathname } = link;
  return pathname === toHref('/') || pathname.startsWith(`${EDITOR_BASE}/`)
    ? fromPathname(pathname)
    : null;
}

/** エラーと警告の数。ふだんは0なので出さない */
function ProblemCount({ errors, warnings }: { errors: number; warnings: number }) {
  if (errors + warnings === 0) return null;
  return (
    <span className="flex items-center gap-1" title={`エラー ${errors}件、警告 ${warnings}件`}>
      <Icon name="error" size={12} />
      <span className="sr-only">エラー</span>
      {errors}
      <Icon name="warning" size={12} className="ml-1" />
      <span className="sr-only">警告</span>
      {warnings}
    </span>
  );
}

/** エディタの枠。ファイルを移っても作り直されないので、タブ、大きさ、表示の切り替えが残る */
export function EditorFrame({ data, motd, virtualSources, links, children }: Props) {
  const { build } = data;
  // ブランチ遊び。読み直すと元に戻る
  const [branch, setBranch] = useState(build.branch);
  const broken = filesOnlyOn(branch);
  const files = [...data.files, ...broken];
  const settings = useSettings();
  const sourceOf = (file: string) =>
    file === SETTINGS_FILE
      ? settingsSource(settings)
      : (virtualSources[file] ?? FIXED_SOURCES[file]);
  // 画面を描く前の1回では、上のバーの色までは変えられないので、ここで合わせる
  useEffect(() => applyAppearance(getSettings()), []);
  const pathname = usePathname();
  const router = useRouter();
  const offline = useOffline();
  const [pending, startTransition] = useTransition();
  /** 最後に開こうとしたファイル */
  const [target, setTarget] = useState<string | null>(null);
  const [failure, setFailure] = useState<Failure | null>(null);
  const path = fromPathname(pathname);
  const pageFile = data.files.find((item) => item.path === path)?.file;

  const [fileMode, setFileMode] = useState<ViewMode>('preview');
  /** 設定の表示。ソースで読んでいる人にも選ぶ欄を見せ、戻ったらソースのままにするため、別に覚える */
  const [settingsMode, setSettingsMode] = useState<ViewMode>('preview');
  const [virtual, setVirtual] = useState<string | null>(null);
  const [tabs, setTabs] = useState<string[]>(pageFile ? [pageFile] : []);
  const [menuOpen, setMenuOpen] = useState(false);
  const [treeOpen, setTreeOpen] = useState(true);
  const [terminalOpen, setTerminalOpen] = useState(true);
  const [treeWidth, setTreeWidth] = useState<number | null>(null);
  const [terminalHeight, setTerminalHeight] = useState<number | null>(null);

  const addTab = (file: string) =>
    setTabs((prev) => (prev.includes(file) ? prev : [...prev, file]));

  // 住所が変わったら（リンク、戻る・進むのどれでも）、そのファイルのタブを前に出す
  const [seenPath, setSeenPath] = useState(path);
  if (seenPath !== path) {
    setSeenPath(path);
    setVirtual(null);
    if (pageFile) addTab(pageFile);
  }

  const current = virtual ?? pageFile ?? path.slice(1);
  const inSettings = virtual === SETTINGS_FILE;
  const [mode, setMode] = inSettings ? [settingsMode, setSettingsMode] : [fileMode, setFileMode];
  const title = inSettings && mode === 'preview' ? '設定' : current;
  const breadcrumb = title.split('/');
  /** 前に出ているファイルのエラーと警告。バグったファイルにだけある */
  const problems = broken.find(({ file }) => file === virtual)?.problems;

  /** ファイルをタブで開く。ツリー、タブ、本文のリンク、ターミナルのどれも、ここを通る */
  const openFile = (file: string) => {
    const item = files.find((candidate) => candidate.file === file);
    if (!item) return;
    addTab(file);
    setMenuOpen(false);
    if (item.path === null) return setVirtual(file);
    if (item.path === path) return setVirtual(null);
    // 住所のないファイルは、移り終わるまで出しておく。先に消すと、下にあるページが一瞬出る
    setTarget(file);
    const href = toHref(item.path);
    startTransition(() => router.push(href, { scroll: false }));
  };

  const commandLine = useRef<TerminalHandle>(null);

  /** ツリーで押したとき。スクリプトは、開くのに加えてターミナルで動かす */
  const openFromTree = (file: string) => {
    openFile(file);
    const script = scriptOf(file);
    if (!script) return;
    setTerminalOpen(true);
    commandLine.current?.run(scriptCommand(script.name));
  };

  /** タブを閉じる。前に出ているものを閉じたら左隣を開き、何も残らなければ README.md に戻る */
  const closeTabs = (closing: readonly string[]) => {
    const isLeft = (tab: string) => !closing.includes(tab);
    const rest = tabs.filter(isLeft);
    setTabs(rest);
    if (isLeft(current)) return;
    openFile(tabs.slice(0, tabs.indexOf(current)).findLast(isLeft) ?? rest[0] ?? 'README.md');
  };

  /** ブランチを切り替える。前のブランチだけにあったファイルは、タブごと閉じる */
  const switchBranch = (name: string) => {
    setBranch(name);
    closeTabs(broken.map(({ file }) => file));
  };

  // 枠の中のリンクは、押したらタブで開く。ない住所のリンクは、ブラウザに任せる
  const openLink = (event: MouseEvent) => {
    const linked = linkedPath(event);
    const item = linked && files.find((candidate) => candidate.path === linked);
    if (!item) return;
    event.preventDefault();
    openFile(item.file);
  };

  const reportFailure = useCallback(
    (retry: () => void) => setFailure({ file: current, retry }),
    [current],
  );

  const showDelivery = useCallback<ShowDelivery>(
    (subject, outcome) => commandLine.current?.deliver(subject, outcome),
    [],
  );

  // 表示の位置は、ファイルと表示ごとに覚えて自分で戻す。ブラウザは本文の箱の位置までは戻さない
  const pane = useRef<HTMLDivElement>(null);
  const positions = useRef(new Map<string, number>());
  const view = `${mode}:${current}`;
  useLayoutEffect(() => {
    if (pane.current) pane.current.scrollTop = positions.current.get(view) ?? 0;
  }, [view]);

  // スマホのメニュー。開いたら中へ、閉じたら元のボタンへフォーカスを移す
  const menuButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!menuOpen) return;
    const opener = menuButton.current;
    closeButton.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    // 開いたまま PC の幅に広げたら閉じる。後ろを触れなくしたままにしないため
    const wide = window.matchMedia('(min-width: 48rem)');
    const onWide = () => setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    wide.addEventListener('change', onWide);
    return () => {
      window.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onWide);
      opener?.focus();
    };
  }, [menuOpen]);

  const tree = useRef<HTMLDivElement>(null);
  const terminal = useRef<HTMLElement>(null);
  const terminalButton = useRef<HTMLButtonElement>(null);
  const keyboard = useKeyboardArea(terminal);
  const sizes = {
    ...(keyboard && { top: keyboard.top, height: keyboard.height }),
    ...(treeWidth !== null && { '--tree-width': `${treeWidth}px` }),
    ...(terminalHeight !== null && { '--terminal-height': `${terminalHeight}px` }),
  } as CSSProperties;

  return (
    <div
      className="editor-frame"
      style={sizes}
      data-keyboard={keyboard !== null}
      onClickCapture={openLink}
    >
      <header className="title-bar" inert={menuOpen}>
        <button
          ref={menuButton}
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
        <p className="title-box max-md:hidden">
          <Icon name="search" size={12} />
          silmo — silmo.jp
        </p>
        <p className="min-w-0 flex-1 truncate font-code text-[13px] text-muted md:hidden">
          silmo › <span className="text-bright">{title}</span>
        </p>
        <ModeSwitch mode={mode} onChange={setMode} className="pr-1.5 md:hidden" />
      </header>

      <div className="editor-body">
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          className="menu-backdrop"
          data-open={menuOpen}
          onClick={() => setMenuOpen(false)}
        />
        <div id="sidebar" ref={tree} className="sidebar" data-open={menuOpen}>
          <div className="flex h-12 shrink-0 items-center border-b border-line pr-1 pl-4 md:hidden">
            <span className="flex-1 font-code font-semibold text-bright">silmo</span>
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
            treeOpen={treeOpen}
            onToggleTree={() => setTreeOpen((open) => !open)}
            onOpen={openFromTree}
          />
        </div>
        {treeOpen && (
          <ResizeHandle
            label="ツリーの幅"
            orientation="vertical"
            value={treeWidth ?? TREE.initial}
            min={TREE.min}
            max={TREE.max}
            measure={() => tree.current?.querySelector('#file-tree')?.clientWidth ?? TREE.initial}
            direction={1}
            onChange={(size) => setTreeWidth(clamp(size, TREE.min, TREE.max))}
            className="max-md:hidden"
          />
        )}

        <div className="editor-main" inert={menuOpen}>
          <div className="tab-row">
            <TabBar
              tabs={tabs.flatMap((tab) => files.find((item) => item.file === tab) ?? [])}
              current={current}
              onOpen={openFile}
              onClose={(file) => closeTabs([file])}
            />
            <ModeSwitch mode={mode} onChange={setMode} className="pr-3 pl-2 max-md:hidden" />
          </div>
          <p className="flex h-[22px] shrink-0 items-center px-4 font-code text-xs text-muted max-md:hidden">
            {['silmo', ...breadcrumb].join(' › ')}
          </p>
          <div
            ref={pane}
            className="editor-pane"
            // 中身が長いとき、キーボードだけでも送れるようにする
            tabIndex={0}
            role="region"
            aria-label={title}
            onScroll={(event) => positions.current.set(view, event.currentTarget.scrollTop)}
          >
            {inSettings && mode === 'preview' && <SettingsView />}
            {virtual &&
              title === virtual &&
              // バグった Markdown は、エラーの波線を見せるため、プレビューでもソースで出す
              (mode === 'preview' && languageOf(virtual) === 'markdown' && !problems ? (
                <article className="preview">
                  <Markdown source={sourceOf(virtual) ?? ''} toHref={() => null} />
                </article>
              ) : (
                <SourceView
                  source={sourceOf(virtual) ?? ''}
                  language={languageOf(virtual)}
                  problems={problems}
                />
              ))}
            <main hidden={virtual !== null}>
              <ReportFailureContext value={reportFailure}>
                <ShowDeliveryContext value={showDelivery}>
                  <ViewModeContext value={fileMode}>{children}</ViewModeContext>
                </ShowDeliveryContext>
              </ReportFailureContext>
            </main>
          </div>

          {/* 隠しても消さない。行と打ちかけの文字を残すため */}
          <section
            ref={terminal}
            aria-label="ターミナル"
            className="terminal"
            // 打った文字も出力も、Clarity の記録に残さない（SCR-legal）
            data-clarity-mask="true"
            hidden={!terminalOpen}
          >
            <ResizeHandle
              label="ターミナルの高さ"
              orientation="horizontal"
              value={terminalHeight ?? TERMINAL.initial}
              min={TERMINAL.min}
              max={TERMINAL.max}
              measure={() => terminal.current?.clientHeight ?? TERMINAL.initial}
              direction={-1}
              onChange={(size) =>
                setTerminalHeight(
                  clamp(
                    size,
                    terminal.current
                      ? parseFloat(getComputedStyle(terminal.current).minHeight)
                      : TERMINAL.min,
                    Math.min(TERMINAL.max, window.innerHeight - EDITOR_MIN),
                  ),
                )
              }
            />
            <div className="flex h-9 shrink-0 items-center pr-1 pl-4 text-xs tracking-wide md:h-[35px] md:text-[11px]">
              <h2 className="flex-1">
                <span className="border-line-active text-bright md:border-b md:py-2">
                  ターミナル
                </span>
              </h2>
              <button
                type="button"
                className="icon-button md:size-7"
                aria-label="ターミナルを隠す"
                onClick={() => {
                  setTerminalOpen(false);
                  // このボタンも隠れるので、また出せるボタンへ移す
                  terminalButton.current?.focus();
                }}
              >
                <Icon name="down" size={18} />
              </button>
            </div>
            <Terminal
              ref={commandLine}
              data={{ ...data, files, branch }}
              motd={motd}
              current={current}
              loading={pending ? target : null}
              offline={offline}
              failure={failure}
              bootAnimation={settings.bootAnimation}
              readSource={async (file) => sourceOf(file) ?? readSource(file)}
              onOpen={openFile}
              onSwitchBranch={switchBranch}
            />
          </section>
        </div>
      </div>

      <footer className="status-bar" inert={menuOpen}>
        <BranchMenu
          data={{ ...data, branch }}
          onSwitch={(name) => commandLine.current?.run(`git checkout ${name}`)}
          onOpen={openFile}
        />
        <ProblemCount {...countProblems(broken)} />
        <span title="最後にビルドしたコミット">✓ {build.commit}</span>
        <span className="max-md:hidden">deployed {formatDateTime(build.deployedAt)}</span>
        <span className="flex-1" />
        <button
          ref={terminalButton}
          type="button"
          className="status-button"
          aria-expanded={terminalOpen}
          onClick={() => setTerminalOpen((open) => !open)}
        >
          ターミナル
        </button>
        <span className="max-md:hidden">
          {languageOf(current) === 'markdown' ? 'Markdown' : languageOf(current).toUpperCase()}
        </span>
        <span className="max-md:hidden">UTF-8</span>
      </footer>
    </div>
  );
}
