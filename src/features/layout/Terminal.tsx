'use client';
// 仕様: SCR-terminal, SCR-play
import {
  useEffect,
  useEffectEvent,
  useImperativeHandle,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type Ref,
} from 'react';

import { languageOf } from '@/domain/files';
import { bootSteps } from '@/domain/terminal/boot';
import { EXIT_CLAUDE } from '@/domain/terminal/claude';
import { runCommand } from '@/domain/terminal/commands';
import { mailCommand } from '@/domain/terminal/delivery';
import {
  candidates,
  complete,
  interrupt,
  JOKE_BUTTON,
  recall,
  type Recalled,
} from '@/domain/terminal/input';
import { RANDOM_COMMANDS } from '@/domain/terminal/jokes';
import {
  ENTER_COMMAND,
  text,
  UP_COMMAND,
  type Shell,
  type TerminalData,
} from '@/domain/terminal/lines';
import { CLARITY_MASK, CLARITY_SECRET } from '@/components/ui/clarity/privacy-marks';

import type { ShowDelivery } from './editor-context';
import { BinarySpinner, Spinner, ThinkingSpinner } from './Spinner';
import { INITIAL_STATE, keepsFollowing, terminalReducer } from './terminal-state';
import { OutputRow, Prompt } from './TerminalOutput';
import { useReducedMotion } from './useReducedMotion';

/** 押したコマンドを自動で打つ時間（ミリ秒）。長いコマンドでも、待たされたと感じない長さにした */
const AUTO_TYPE_TIME = 280;
const AUTO_TYPE_INTERVAL = 20;

/** ターミナルの外から頼めること */
export type TerminalHandle = {
  /** コマンドを打って動かす。何か流れていたら、それを終わらせてから打つ */
  run: (command: string) => void;
  /** 問い合わせを送る進み具合を出す。打つ所はふさがない */
  deliver: ShowDelivery;
};

export type Failure = { file: string; retry: () => void };

type Props = {
  ref: Ref<TerminalHandle>;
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
  /** 起動演出を流すか。見る人が設定で選ぶ */
  bootAnimation: boolean;
  readSource: (file: string) => Promise<string>;
  onOpen: (file: string) => void;
  onSwitchBranch: (branch: string) => void;
};

type RunOptions = {
  /** 打ったときにいるシェル。続けて打つときに、前のコマンドで移った先を渡す */
  from?: Shell;
  keepsDraft?: boolean;
};

const random = <T,>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)];
const isEditable = (target: EventTarget | null) =>
  target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;
/** 日本語の変換のためのキーか。Safari は確定のキーを変換中と言わないので、番号でも見る */
const isComposing = (event: globalThis.KeyboardEvent) => event.isComposing || event.keyCode === 229;
const isTouch = () => window.matchMedia('(pointer: coarse)').matches;

/** 下のパネルに置くターミナルの中身。隠しても、行と打ちかけの文字は残る */
export function Terminal(props: Props) {
  const { ref, data, motd, current, loading, offline, failure } = props;
  const { bootAnimation, readSource, onOpen, onSwitchBranch } = props;
  const reduced = useReducedMotion();
  const [state, dispatch] = useReducer(terminalReducer, INITIAL_STATE);
  const { booting, playing, typing, thinking, shell, history } = state;
  const [draft, setDraft] = useState('');
  const [caret, setCaret] = useState(0);
  /** ↑↓ で見ている履歴。見ていなければ `null` */
  const [recalled, setRecalled] = useState<Recalled | null>(null);
  const [reading, setReading] = useState<string | null>(null);
  /** 打ったように見せている途中のコマンド。`keepsDraft` なら、打ちかけの文字を残す */
  const [auto, setAuto] = useState<{ command: string; keepsDraft: boolean } | null>(null);
  const busy = booting || playing !== null || auto !== null;
  const inClaude = shell.place === 'claude';

  /** 出力を読み上げるか。起動演出とスクリプトの行がまとめて読まれないように、その行が出たあとに始める */
  const [announcing, setAnnouncing] = useState(false);
  const quiet = booting || (playing !== null && !inClaude);
  useEffect(() => {
    if (quiet) return;
    const timer = setTimeout(() => setAnnouncing(true));
    return () => {
      clearTimeout(timer);
      setAnnouncing(false);
    };
  }, [quiet]);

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
  const skipsBoot = reduced || !bootAnimation;
  // 起動演出。開くたびに毎回流す
  useEffect(() => {
    if (!booting) return;
    const steps = skipsBoot ? [] : bootSteps(new Date());
    let timer: ReturnType<typeof setTimeout>;
    const next = (index: number) => {
      const step = steps[index];
      timer = setTimeout(() => {
        if (!step) return finish();
        dispatch({ type: 'step', step });
        next(index + 1);
      }, step?.after ?? 0);
    };
    next(0);
    return () => clearTimeout(timer);
  }, [booting, skipsBoot]);

  /** スクリプトをどこまで出したか。途中で視差効果の設定が変わっても、続きから出す */
  const progress = useRef<{ playing: typeof playing; index: number }>({ playing: null, index: 0 });
  // ジョークスクリプト。視差効果を減らす設定のときは、流さずに残りの行を一度に出す
  useEffect(() => {
    if (!playing) return;
    const { steps } = playing;
    if (progress.current.playing !== playing) progress.current = { playing, index: 0 };
    let timer: ReturnType<typeof setTimeout>;
    const next = () => {
      const { index } = progress.current;
      const step = steps[index];
      timer = setTimeout(
        () => {
          if (!step || reduced) {
            const rest = steps.slice(index).flatMap((item) => ('line' in item ? [item.line] : []));
            return dispatch({ type: 'played', rest });
          }
          progress.current.index += 1;
          dispatch({ type: 'step', step });
          next();
        },
        reduced ? 0 : (step?.after ?? 0),
      );
    };
    next();
    return () => clearTimeout(timer);
  }, [playing, reduced]);
  const stopPlaying = () =>
    dispatch({
      type: 'played',
      rest: [text('^C', 'muted'), ...(inClaude ? [] : [text('KeyboardInterrupt', 'error')])],
    });

  const scroller = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const chips = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  /** 一番下に付いていくか。上に遡ったらやめる */
  const following = useRef(true);
  const scrolledTop = useRef(0);
  const toBottom = () => {
    const box = scroller.current;
    if (box && following.current) box.scrollTop = box.scrollHeight;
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

  const run = (raw: string, { from = shell, keepsDraft = false }: RunOptions = {}) => {
    const command = raw.trim();
    const result = runCommand(command, {
      data,
      shell: from,
      history,
      now: new Date(),
      motd: random(motd),
      random: Math.random,
    });
    following.current = true;
    if (!keepsDraft) {
      setRecalled(null);
      change('');
    }
    dispatch({ type: 'ran', command, result, current });
    if (result.cat) void cat(result.cat);
    if (result.branch) onSwitchBranch(result.branch);
    if (!result.open) return;
    onOpen(result.open);
    // スマホでは、開いたファイルが見えるようにキーボードをしまう
    if (isTouch()) input.current?.blur();
  };

  const pressInterrupt = useEffectEvent((event: globalThis.KeyboardEvent) => {
    if (!event.ctrlKey || event.key !== 'c') return;
    const field = isEditable(event.target) ? event.target : null;
    const action = interrupt({
      playing: playing !== null,
      busy,
      place: shell.place,
      draft,
      elsewhere: field !== null && field !== input.current,
      hidden: Boolean(scroller.current?.closest('[hidden]')),
      repeated: event.repeat,
      composing: isComposing(event),
      selected: window.getSelection()?.isCollapsed === false,
      field: field && { start: field.selectionStart, end: field.selectionEnd },
    });
    if (!action) return;
    event.preventDefault();
    if (action === 'stop') stopPlaying();
    else if (action === 'erase') change('');
    else run(EXIT_CLAUDE);
  });
  // ツリーや候補のボタンを押したあとは、フォーカスが打つ所にない。どこにあっても Ctrl+C を受ける
  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => pressInterrupt(event);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const runAuto = useEffectEvent((command: string, keepsDraft: boolean) => {
    setAuto(null);
    run(command, { keepsDraft });
  });
  // 押したコマンドを、打ったように見せてから動かす。動かすのは、打ち終わったときの画面に対して
  useEffect(() => {
    if (!auto) return;
    const { command, keepsDraft } = auto;
    const step = reduced
      ? command.length
      : Math.ceil((command.length * AUTO_TYPE_INTERVAL) / AUTO_TYPE_TIME);
    let length = 0;
    const timer = setInterval(
      () => {
        length += step;
        if (!reduced && length < command.length + step) {
          dispatch({ type: 'typing', text: command.slice(0, length) });
          return;
        }
        clearInterval(timer);
        runAuto(command, keepsDraft);
      },
      reduced ? 0 : AUTO_TYPE_INTERVAL,
    );
    return () => clearInterval(timer);
  }, [auto, reduced]);

  const typeAndRun = (command: string) => {
    if (busy) return;
    following.current = true;
    setAuto({ command, keepsDraft: false });
  };

  useImperativeHandle(ref, () => ({
    run: (command) => {
      // 二度押しでは、打ち直さない
      if (auto?.command === command) return;
      if (booting) finishBoot();
      if (playing) stopPlaying();
      // `claude` が動いていたら終わらせ、コンテナの外にいたら中に入ってから打つ。
      // 画面のボタンは、どこにいても効くようにする
      const keepsDraft = true;
      if (inClaude) run(EXIT_CLAUDE, { keepsDraft });
      if (shell.place === 'host') {
        if (!shell.up) run(UP_COMMAND, { keepsDraft });
        run(ENTER_COMMAND, { from: { place: 'host', up: true }, keepsDraft });
      }
      following.current = true;
      setAuto({ command, keepsDraft });
    },
    deliver: (subject, outcome) => {
      following.current = true;
      dispatch({
        type: 'printed',
        lines: [
          // コンテナの外では `mail` が動かないので、外にいるときも中で打ったことにする
          { kind: 'input', place: 'container', text: mailCommand(subject) },
          { kind: 'delivery', outcome },
        ],
      });
    },
  }));

  /** マウスで押したあとは、続けて打てるように打つ所へ戻す。キーボードで押したときと指では動かさない */
  const returnToInput = (event: MouseEvent) => {
    if (event.detail > 0 && !isTouch()) input.current?.focus({ preventScroll: true });
  };

  const moveHistory = (step: 1 | -1) => {
    if (inClaude) return;
    const next = recall(history, recalled, draft, step);
    if (!next) return;
    setRecalled(next.recalled);
    change(next.text);
  };

  const pressKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (isComposing(event.nativeEvent)) return;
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

  const shown = typing ?? (auto ? '' : draft);
  const at = typing?.length ?? (auto ? 0 : caret);
  const waiting = reading ?? loading;

  return (
    <>
      <div
        ref={scroller}
        className="terminal-scroll"
        {...CLARITY_MASK}
        {...trackFocus}
        onScroll={(event) => {
          following.current = keepsFollowing(
            following.current,
            scrolledTop.current,
            event.currentTarget,
          );
          scrolledTop.current = event.currentTarget.scrollTop;
        }}
        onClick={(event) => {
          // 空いている所を押しても打てるようにする。文字を選んでいるときは邪魔しない
          if (window.getSelection()?.isCollapsed) returnToInput(event);
        }}
      >
        <div ref={inner}>
          {/* 起動演出は読み上げず、済んだことだけを下の1行で伝える */}
          <div
            role="log"
            aria-label="ターミナルの出力"
            aria-live={announcing && !quiet ? 'polite' : 'off'}
          >
            {state.lines.map(({ id, line }) => (
              <OutputRow key={id} line={line} onCommand={typeAndRun} disabled={busy} />
            ))}
            {thinking && <ThinkingSpinner word={thinking} />}
            <Spinner
              label={
                waiting &&
                (offline ? '通信が切れています。つながったら続けます' : `fetching ${waiting}...`)
              }
            />
          </div>
          <form
            className="terminal-prompt"
            data-place={shell.place}
            data-busy={busy}
            autoComplete="off"
            onSubmit={(event) => {
              event.preventDefault();
              if (!busy) run(draft);
            }}
          >
            <div aria-hidden="true" className="flex">
              {playing && !inClaude && typing === null ? (
                <BinarySpinner label={`running ${playing.name} ...`} />
              ) : (
                <>
                  <Prompt place={booting ? 'host' : shell.place} />
                  <span className="terminal-typed">
                    {shown.slice(0, at)}
                    {/* 打つたびに描き直して、打った直後は点いた所から始める */}
                    <span key={`${at}:${shown}`} className="terminal-cursor">
                      {shown[at] ?? ' '}
                    </span>
                    {shown.slice(at + 1)}
                    {!shown && !busy && shell.place === 'host' && shell.up && (
                      <span className="text-muted"> ← exec で中に戻れます</span>
                    )}
                  </span>
                </>
              )}
            </div>
            {/* 16px より小さい入力欄では iPhone の画面が拡大されるので、透明な欄を重ねて文字は上で描く */}
            <input
              {...CLARITY_SECRET}
              ref={input}
              className="terminal-input"
              aria-label={inClaude ? 'Claude Codeに送る文を入力' : 'コマンドを入力'}
              value={draft}
              readOnly={booting || playing !== null}
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="go"
              onChange={(event) => {
                if (busy) return;
                setRecalled(null);
                change(event.target.value, event.target.selectionStart ?? undefined);
              }}
              onSelect={(event) =>
                setCaret(event.currentTarget.selectionStart ?? event.currentTarget.value.length)
              }
              onKeyDown={pressKey}
            />
          </form>
        </div>
      </div>
      <div
        ref={chips}
        {...CLARITY_MASK}
        role="group"
        aria-label="コマンドの候補"
        className="terminal-chips"
        {...trackFocus}
      >
        {booting ? (
          <button type="button" className="terminal-chip" onClick={finishBoot}>
            起動をスキップ
          </button>
        ) : playing ? (
          <button type="button" className="terminal-chip" onClick={stopPlaying}>
            ^C 止める
          </button>
        ) : (
          <>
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
            {candidates(draft, data, shell).map((command) => (
              <button
                key={command}
                type="button"
                className="terminal-chip"
                aria-label={command === JOKE_BUTTON ? 'おまかせで何か打つ' : undefined}
                aria-disabled={busy}
                onClick={(event) => {
                  typeAndRun(command === JOKE_BUTTON ? random(RANDOM_COMMANDS) : command);
                  returnToInput(event);
                }}
              >
                {command}
              </button>
            ))}
          </>
        )}
      </div>
      <p role="status" className="sr-only">
        {quiet ? '' : state.played ? `${state.played} が終わりました` : 'ターミナルが起動しました'}
      </p>
    </>
  );
}
