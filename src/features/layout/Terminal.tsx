'use client';
// 仕様: SCR-terminal, SCR-play
import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
} from 'react';

import { languageOf } from '@/domain/files';
import { bootSteps } from '@/domain/terminal/boot';
import { runCommand } from '@/domain/terminal/commands';
import { candidates, complete, JOKE_BUTTON, recall, type Recalled } from '@/domain/terminal/input';
import { JOKE_COMMANDS } from '@/domain/terminal/jokes';
import type { TerminalData } from '@/domain/terminal/lines';

import { Spinner } from './Spinner';
import { INITIAL_STATE, terminalReducer } from './terminal-state';
import { OutputRow, Prompt } from './TerminalOutput';
import { useReducedMotion } from './useReducedMotion';

/** 押したコマンドを自動で打つ時間（ミリ秒）。長いコマンドでも、待たされたと感じない長さにした */
const AUTO_TYPE_TIME = 280;
const AUTO_TYPE_INTERVAL = 20;

/** 一番下からこのくらいのずれなら、下に付いていく（px） */
const FOLLOW_MARGIN = 16;

export type Failure = { file: string; retry: () => void };

type Props = {
  data: TerminalData;
  /** 起動のときに1つ選んで出すひとこと */
  motd: readonly string[];
  /** 前に出ているファイル */
  current: string;
  /** 開くのを待っているファイル */
  loading: string | null;
  offline: boolean;
  /** 開くのに失敗したファイル */
  failure: Failure | null;
  readSource: (file: string) => Promise<string>;
  onOpen: (file: string) => void;
};

const random = <T,>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)];
const isTouch = () => window.matchMedia('(pointer: coarse)').matches;

/** 下のパネルに置くターミナルの中身。隠しても、行と打ちかけの文字は残る */
export function Terminal(props: Props) {
  const { data, motd, current, loading, offline, failure, readSource, onOpen } = props;
  const reduced = useReducedMotion();
  const [state, dispatch] = useReducer(terminalReducer, INITIAL_STATE);
  const { booting, typing, shell, history } = state;
  const [draft, setDraft] = useState('');
  const [caret, setCaret] = useState(0);
  /** ↑↓ で見ている履歴。見ていなければ `null` */
  const [recalled, setRecalled] = useState<Recalled | null>(null);
  const [reading, setReading] = useState<string | null>(null);
  const busy = booting || typing !== null;

  /** 出力の読み上げを始めたか。起動の行までまとめて読まれないように、その行が出たあとに始める */
  const [announcing, setAnnouncing] = useState(false);
  useEffect(() => {
    if (booting) return;
    const timer = setTimeout(() => setAnnouncing(true));
    return () => clearTimeout(timer);
  }, [booting]);

  // ツリー、タブ、戻る・進むでファイルが前に出たら、`code` を打った行を出す
  const [seenFile, setSeenFile] = useState(current);
  if (seenFile !== current) {
    setSeenFile(current);
    if (data.files.some(({ file }) => file === current)) {
      dispatch({ type: 'opened', file: current });
    }
  }
  const [seenFailure, setSeenFailure] = useState(failure);
  if (seenFailure !== failure) {
    setSeenFailure(failure);
    if (failure) {
      dispatch({
        type: 'printed',
        lines: [
          { kind: 'text', text: `Error: ${failure.file} を読み込めませんでした`, tone: 'error' },
          { kind: 'retry', retry: failure.retry },
        ],
      });
    }
  }

  const finishBoot = () =>
    dispatch({
      type: 'booted',
      greeting: { years: data.years, motd: random(motd) },
      now: new Date(),
    });
  const finish = useEffectEvent(finishBoot);
  // 起動演出。開くたびに毎回流す
  useEffect(() => {
    if (!booting) return;
    const steps = reduced ? [] : bootSteps(new Date());
    let timer: ReturnType<typeof setTimeout>;
    const next = (index: number) => {
      const step = steps[index];
      timer = setTimeout(() => {
        if (!step) return finish();
        dispatch({ type: 'boot', step });
        next(index + 1);
      }, step?.after ?? 0);
    };
    next(0);
    return () => clearTimeout(timer);
  }, [booting, reduced]);

  const scroller = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const chips = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  /** 一番下に付いていくか。上に遡ったらやめる */
  const following = useRef(true);
  const toBottom = () => {
    const box = scroller.current;
    if (box && following.current) box.scrollTop = box.scrollHeight;
  };
  const returnToBottom = () => {
    following.current = true;
    toBottom();
  };
  useLayoutEffect(toBottom, [state.lines, typing]);
  // パネルの高さが変わったときと、行の外（スピナーなど）で伸びたときも付いていく
  useEffect(() => {
    if (!scroller.current || !inner.current) return;
    const observer = new ResizeObserver(toBottom);
    observer.observe(scroller.current);
    observer.observe(inner.current);
    return () => observer.disconnect();
  }, []);

  // フォーカスのある部品が消えたら、打つ所へ移す（「起動をスキップ」や、押すと消える候補）。
  // 指で押したときは、キーボードがせり上がるので移さない
  const focused = useRef<Element>(null);
  const trackFocus = {
    onFocus: (event: FocusEvent) => {
      focused.current = event.target;
    },
    onBlur: () => {
      focused.current = null;
    },
  };
  useLayoutEffect(() => {
    if (!focused.current || focused.current.isConnected) return;
    focused.current = null;
    if (!isTouch()) input.current?.focus({ preventScroll: true });
  });

  const change = (value: string, at = value.length) => {
    setDraft(value);
    setCaret(at);
  };

  const cat = async (file: string) => {
    setReading(file);
    try {
      const source = await readSource(file);
      dispatch({
        type: 'printed',
        lines: [{ kind: 'source', source, language: languageOf(file) }],
      });
    } catch {
      dispatch({
        type: 'printed',
        lines: [
          { kind: 'text', text: `cat: ${file}: 読み込めませんでした`, tone: 'error' },
          { kind: 'retry', retry: () => void cat(file) },
        ],
      });
    } finally {
      // 待っている間に別のファイルを読み始めていたら、そちらの表示を消さない
      setReading((waiting) => (waiting === file ? null : waiting));
    }
  };

  const run = (raw: string) => {
    const command = raw.trim();
    const result = runCommand(command, {
      data,
      shell,
      history,
      now: new Date(),
      motd: random(motd),
    });
    following.current = true;
    setRecalled(null);
    change('');
    dispatch({ type: 'ran', command, result, current });
    if (result.cat) void cat(result.cat);
    if (!result.open) return;
    onOpen(result.open);
    // スマホでは、開いたファイルが見えるようにキーボードをしまう
    if (isTouch()) input.current?.blur();
  };

  const autoTyping = useRef<ReturnType<typeof setInterval>>(undefined);
  useEffect(() => () => clearInterval(autoTyping.current), []);

  /** 押したコマンドを、打ったように見せてから動かす */
  const typeAndRun = (command: string) => {
    if (busy) return;
    if (reduced) return run(command);
    const step = Math.ceil((command.length * AUTO_TYPE_INTERVAL) / AUTO_TYPE_TIME);
    let length = 0;
    following.current = true;
    // 最初の文字を待たずに受け付けを止める。続けて押されても、二重に打ち始めない
    dispatch({ type: 'typing', text: '' });
    const timer = setInterval(() => {
      length += step;
      if (length < command.length + step) {
        dispatch({ type: 'typing', text: command.slice(0, length) });
        return;
      }
      clearInterval(timer);
      run(command);
    }, AUTO_TYPE_INTERVAL);
    autoTyping.current = timer;
  };

  /** マウスで押したあとは、続けて打てるように打つ所へ戻す。キーボードで押したときと指では動かさない */
  const returnToInput = (event: MouseEvent) => {
    if (event.detail > 0 && !isTouch()) input.current?.focus({ preventScroll: true });
  };

  const moveHistory = (step: 1 | -1) => {
    const next = recall(history, recalled, draft, step);
    if (!next) return;
    setRecalled(next.recalled);
    change(next.text);
  };

  const pressKey = (event: KeyboardEvent<HTMLInputElement>) => {
    // 日本語の変換中のキーは、変換のためのもの。Safari は確定のキーを変換中と言わないので、番号でも見る
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    const { key } = event;
    if (key === 'Tab' && !event.shiftKey && draft.trim() && !busy) {
      event.preventDefault();
      change(complete(draft, data, shell));
    } else if (key === 'ArrowUp' || key === 'ArrowDown') {
      event.preventDefault();
      if (!busy) moveHistory(key === 'ArrowUp' ? -1 : 1);
    } else if (key === 'Escape') {
      // 打ちかけでも抜けられるように、次の部品（候補のボタン）へ移す
      chips.current?.querySelector('button')?.focus();
    }
  };

  const shown = typing ?? draft;
  const at = typing === null ? caret : typing.length;
  const waiting = reading ?? loading;
  const idle = !shown && !busy;
  const suggestions = candidates(draft, data, shell);
  let caption = '候補（打たなくても、タップで動きます）';
  if (draft.trim()) {
    caption = suggestions.length ? '候補（タップで実行）' : 'Enter か ↵ で実行。候補はありません';
  }

  return (
    <>
      <div
        ref={scroller}
        className="terminal-scroll"
        {...trackFocus}
        onScroll={(event) => {
          const { scrollTop, clientHeight, scrollHeight } = event.currentTarget;
          following.current = scrollTop + clientHeight >= scrollHeight - FOLLOW_MARGIN;
        }}
        onClick={(event) => {
          // 空いている所を押しても打てるようにする。文字を選んでいるときは邪魔しない
          if (window.getSelection()?.isCollapsed) returnToInput(event);
        }}
      >
        <div ref={inner}>
          {/* 起動演出は読み上げず、済んだことだけを下の1行で伝える */}
          <div role="log" aria-label="ターミナルの出力" aria-live={announcing ? 'polite' : 'off'}>
            {state.lines.map(({ id, line }) => (
              <OutputRow key={id} line={line} onCommand={typeAndRun} disabled={busy} />
            ))}
            <Spinner
              label={
                waiting &&
                (offline ? '通信が切れています。つながったら続けます' : `fetching ${waiting}...`)
              }
            />
          </div>
          <form
            className="terminal-prompt"
            autoComplete="off"
            onSubmit={(event) => {
              event.preventDefault();
              if (!busy) run(draft);
            }}
          >
            <div aria-hidden="true" className="flex">
              <Prompt place={booting ? 'host' : shell.place} />
              <span className="terminal-typed">
                {shown.slice(0, at)}
                <span className="terminal-cursor">{shown[at] ?? ' '}</span>
                {shown.slice(at + 1)}
                {idle && (
                  <span className="text-muted">
                    {shell.place === 'host' && shell.up && !booting
                      ? ' ← exec で中に戻れます'
                      : ' ← ここに打てます'}
                  </span>
                )}
              </span>
            </div>
            {/* 16px より小さい入力欄では iPhone の画面が拡大されるので、透明な欄を重ねて文字は上で描く */}
            <input
              ref={input}
              className="terminal-input"
              aria-label="コマンドを入力"
              value={draft}
              readOnly={booting}
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="go"
              onChange={(event) => {
                if (typing !== null) return;
                setRecalled(null);
                change(event.target.value, event.target.selectionStart ?? undefined);
                returnToBottom();
              }}
              onFocus={() => {
                // 遡っていても、キーボードが出たら打つ所と候補が見えるようにする
                if (isTouch()) returnToBottom();
              }}
              onSelect={(event) =>
                setCaret(event.currentTarget.selectionStart ?? event.currentTarget.value.length)
              }
              onKeyDown={pressKey}
            />
          </form>
          <div ref={chips} role="group" aria-label="コマンドの候補" className="terminal-chips">
            {booting ? (
              <button type="button" className="terminal-chip" onClick={finishBoot}>
                起動をスキップ
              </button>
            ) : (
              <>
                <p className="terminal-caption">{caption}</p>
                {draft.trim() && (
                  <button
                    type="button"
                    className="terminal-chip terminal-run"
                    onClick={(event) => {
                      if (!busy) run(draft);
                      returnToInput(event);
                    }}
                  >
                    ↵ 実行
                  </button>
                )}
                {suggestions.map((command) => (
                  <button
                    key={command}
                    type="button"
                    className="terminal-chip"
                    aria-label={command === JOKE_BUTTON ? 'おまかせで何か打つ' : undefined}
                    aria-disabled={busy}
                    onClick={(event) => {
                      typeAndRun(command === JOKE_BUTTON ? random(JOKE_COMMANDS) : command);
                      returnToInput(event);
                    }}
                  >
                    {command}
                  </button>
                ))}
              </>
            )}
          </div>
        </div>
      </div>
      <p role="status" className="sr-only">
        {booting ? '' : 'ターミナルが起動しました'}
      </p>
    </>
  );
}
