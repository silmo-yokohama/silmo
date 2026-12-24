"use client";
// 仕様: SCR-common, SCR-terminal, SCR-play, SCR-settings
// 設計: ARC-pages
import {
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type Ref,
  useCallback,
  useEffect,
  useEffectEvent,
  useId,
  useImperativeHandle,
  useReducer,
  useRef,
  useState,
} from "react";

import { CLARITY_SECRET } from "@/components/ui/clarity-marks";
import { FILES, languageOf } from "@/domain/files";
import { playSource } from "@/domain/play-sources";
import { settingsSource } from "@/domain/settings";
import {
  bootedLines,
  openingSteps,
  playSteps,
  pressSteps,
} from "@/domain/terminal/boot";
import { EXIT_CLAUDE } from "@/domain/terminal/claude";
import { runCommand } from "@/domain/terminal/commands";
import {
  completionOf,
  type CompletionItem,
  JOKE_ITEM,
  nextIndex,
} from "@/domain/terminal/completion";
import { isEnter, oneLine } from "@/domain/terminal/input";
import { RANDOM_COMMANDS } from "@/domain/terminal/jokes";
import {
  type Place,
  type Shell,
  type Step,
  type TerminalData,
  text,
} from "@/domain/terminal/lines";
import { isRunning, wayIn } from "@/domain/terminal/way-in";

import { getSettings, useSettings } from "../settings/settings-store";
import { useReducedMotion } from "../useReducedMotion";
import { BinarySpinner } from "./BinarySpinner";
import { CompletionList, optionId } from "./CompletionList";
import { isComposing } from "./is-composing";
import { isTouch } from "./is-touch";
import { OutputRow } from "./OutputRow";
import { Prompt } from "./Prompt";
import { readSource } from "./read-source";
import { RetryButton } from "./RetryButton";
import { Spinner } from "./Spinner";
import { Thinking } from "./Thinking";
import { INITIAL_STATE, terminalReducer } from "./terminal-state";
import { useDraft } from "./useDraft";
import { useFocusFallback } from "./useFocusFallback";
import { useFollowBottom } from "./useFollowBottom";
import { useInterrupt } from "./useInterrupt";
import { usePromptFocus } from "./usePromptFocus";
import type { Print, TerminalLine } from "./usePrint";

type PromptLineProps = {
  ref: Ref<HTMLTextAreaElement>;
  place: Place;
  /** 入力欄の中身 */
  draft: string;
  /** 画面に描く文字と、カーソルの位置。自動で打っている間は、入力欄の中身と違う */
  shown: string;
  caret: number;
  /** 演出の間や、押したコマンドを打って見せている間か */
  busy: boolean;
  readOnly: boolean;
  /** 流れているスクリプトの名前。あれば、プロンプトの代わりにスピナーを出す */
  running: string | null;
  /** 下に出している候補の一覧の `id` と、そのうち選んでいるものの `id` */
  listId: string | undefined;
  pickedId: string | undefined;
  onChange: (text: string, caret: number) => void;
  onCaret: (text: string, caret: number) => void;
  onFocus: (event: FocusEvent) => void;
  onBlur: () => void;
  onSubmit: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
};

/** 最後のプロンプトの行。文字の透明な入力欄に、打った文字とカーソルを重ねて描く（ARC-pages）。長い文字を折り返すので textarea にする */
function PromptLine(props: PromptLineProps) {
  const { ref, place, draft, shown, caret, busy, readOnly } = props;
  const { running, listId, pickedId } = props;
  const { onChange, onCaret, onFocus, onBlur, onSubmit, onKeyDown } = props;
  const keysId = useId();
  /** カーソルが載っている1文字 */
  const [under = " "] = shown.slice(caret);
  return (
    <div className="terminal-prompt" data-place={place} data-busy={busy}>
      {/* プロンプトの文字や行の空いた所を押しても、入力欄を選べるようにする */}
      <label className="terminal-line">
        {running === null ? (
          <Prompt place={place} />
        ) : (
          <BinarySpinner name={running} />
        )}
        <span className="terminal-field">
          <textarea
            {...CLARITY_SECRET}
            ref={ref}
            className="terminal-input"
            aria-label={
              place === "claude"
                ? "Claude Codeに送る文を入力"
                : "コマンドを入力"
            }
            value={draft}
            readOnly={readOnly}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
            aria-autocomplete="list"
            aria-controls={listId}
            aria-activedescendant={pickedId}
            aria-describedby={keysId}
            onChange={({ target, nativeEvent }) => {
              if (isEnter(nativeEvent)) return onSubmit();
              const typed = oneLine(target.value, target.selectionStart);
              onChange(typed.text, typed.caret);
            }}
            onSelect={({ currentTarget }) =>
              onCaret(currentTarget.value, currentTarget.selectionStart)
            }
            onFocus={onFocus}
            onBlur={onBlur}
            onKeyDown={onKeyDown}
          />
          <span aria-hidden="true" className="terminal-typed">
            {running === null && (
              <>
                {shown.slice(0, caret)}
                {/* 打つたびに描き直して、点滅を、点いた所から始める */}
                <span key={`${caret}:${shown}`} className="terminal-cursor">
                  {under}
                </span>
                {shown.slice(caret + under.length)}
              </>
            )}
          </span>
        </span>
      </label>
      <p id={keysId} hidden>
        Tabで候補を選び、Escで閉じます。閉じたあとのTabで、次の部品へ移ります。
      </p>
    </div>
  );
}

type StopButtonProps = { children: string; onClick: () => void };

/** 起動演出とスクリプトの間だけ、ターミナルの下に出すボタン */
function StopButton({ children, onClick }: StopButtonProps) {
  return (
    <div className="terminal-stop">
      <button type="button" className="chip-button" onClick={onClick}>
        {children}
      </button>
    </div>
  );
}

/** ターミナルの外から頼めること */
export type TerminalHandle = {
  /** 行を足す */
  print: Print;
  /**
   * コマンドを打って動かす。何か流れていたら止め、コンテナの外や `claude` にいたら中のシェルに戻ってから打つ
   * @param opening 同じ操作で開くファイル。ほかのファイルを開いたときと違って、打つのを取りやめない
   */
  run: (command: string, opening?: string) => void;
};

type Props = {
  ref: Ref<TerminalHandle>;
  data: TerminalData;
  /** 最後に開くと決めたファイル */
  target: string;
  /** 開くのを待っているか */
  loading: boolean;
  offline: boolean;
  onOpen: (file: string) => void;
  onSwitchBranch: (branch: string) => void;
};

/** 1つをくじで選ぶ。空なら空の文字 */
const pickOne = (items: readonly string[]) =>
  items[Math.floor(Math.random() * items.length)] ?? "";

/** ターミナルの中身。隠しても消さないので、行と打ちかけの文字が残る */
export function Terminal(props: Props) {
  const { ref, data, target, loading, offline } = props;
  const { onOpen, onSwitchBranch } = props;
  const reduced = useReducedMotion();
  const { bootAnimation } = useSettings();
  const [state, dispatch] = useReducer(terminalReducer, INITIAL_STATE);
  const { lines, shell, history, booting, typing, reading } = state;
  const { playing, played, thinking } = state;
  const isPlaying = playing !== null;
  const inClaude = shell.place === "claude";
  /** 押されて、打ったように見せている途中のコマンド */
  const [pressed, setPressed] = useState<{
    command: string;
    opening?: string | undefined;
  } | null>(null);
  const busy = booting || isPlaying || pressed !== null;

  const input = useRef<HTMLTextAreaElement>(null);
  const {
    draft,
    typed,
    caret,
    setCaret,
    change,
    moveHistory,
    picked,
    pick,
    unpick,
    closed,
    closeList,
    reopenList,
  } = useDraft(input, history);
  const { box, content, follow, followIfSeen, onScroll } = useFollowBottom();
  const focusFallback = useFocusFallback(input);

  const { focused, onFocus, onBlur, onPress } = usePromptFocus(input);
  const listId = useId();
  const completion =
    focused && !busy && !closed ? completionOf(typed, data, shell) : null;

  // 打って見せている間にほかのファイルを開いたら、打つのを取りやめて、あとから開いたほうを残す
  const [seenTarget, setSeenTarget] = useState(target);
  if (seenTarget !== target) {
    setSeenTarget(target);
    if (pressed && pressed.opening !== target) {
      setPressed(null);
      dispatch({ type: "dropped" });
    }
  }

  const step = (next: Step) => dispatch({ type: "step", step: next });

  const { motd } = data.profile;
  const finishBoot = () =>
    dispatch({
      type: "booted",
      lines: bootedLines(data, pickOne(motd), new Date()),
    });
  const onBooted = useEffectEvent(finishBoot);
  useEffect(() => {
    if (!booting) return;
    const steps = openingSteps(new Date(), { bootAnimation, reduced });
    return playSteps(steps, step, onBooted);
  }, [booting, bootAnimation, reduced]);

  const stopPlaying = () => dispatch({ type: "played", stopped: true });
  const restOfPlay = useEffectEvent(() => playing?.rest ?? []);
  // 視差効果を減らす設定のときは、流さずに残りを一度に出す。流れている間に設定が変わっても、続きから出す
  useEffect(() => {
    if (!isPlaying) return;
    return playSteps(reduced ? [] : restOfPlay(), step, () =>
      dispatch({ type: "played" }),
    );
  }, [isPlaying, reduced]);

  /** 出力を読み上げない間。起動演出とスクリプトは、終わったことだけを伝える */
  const quiet = booting || (isPlaying && !inClaude);
  /** 出力を読み上げるか。流した行がまとめて読まれないように、その行が出たあとに始める */
  const [announcing, setAnnouncing] = useState(false);
  useEffect(() => {
    if (quiet) return;
    const timer = setTimeout(() => setAnnouncing(true));
    return () => {
      clearTimeout(timer);
      setAnnouncing(false);
    };
  }, [quiet]);

  /** ブラウザにあるファイルはそのまま、ほかはサーバーから読む */
  const sourceOf = (file: string) =>
    file === FILES.settings
      ? settingsSource(getSettings())
      : (playSource(file, data)?.source ?? readSource(file));

  const showSource = async (file: string) => {
    follow();
    dispatch({ type: "reading", file });
    let added: TerminalLine[];
    try {
      const source = await sourceOf(file);
      added = [{ kind: "source", source, language: languageOf(file) }];
    } catch {
      const retry = <RetryButton onRetry={() => void showSource(file)} />;
      added = [
        text(`cat: ${file}: 読み込めませんでした`, "error"),
        { kind: "live", node: retry },
      ];
    }
    dispatch({ type: "read", file, lines: added });
  };

  /**
   * @param from 打つときにいるシェル。続けて打つときに、前のコマンドで移った先を渡す
   * @returns 移った先
   */
  const run = (raw: string, from: Shell = shell) => {
    const command = raw.trim();
    const result = runCommand(command, {
      data,
      shell: from,
      history,
      now: new Date(),
      motd: pickOne(motd),
      random: Math.random,
    });
    follow();
    // シェルやブランチが変わると候補も変わるので、選んでいた番号を残さない
    unpick();
    dispatch({ type: "ran", command, result });
    if (result.cat) void showSource(result.cat);
    if (result.branch) onSwitchBranch(result.branch);
    if (result.open) {
      onOpen(result.open);
      // スマホでは、開いたファイルが見えるようにキーボードをしまう
      if (isTouch()) input.current?.blur();
    }
    return result.shell;
  };

  // 押したコマンドを、打ったように見せてから動かす。動かすのは、打ち終わったときの画面に対して
  const runPressed = useEffectEvent((command: string) => {
    setPressed(null);
    run(command);
  });
  useEffect(() => {
    if (pressed === null) return;
    const { command } = pressed;
    return playSteps(reduced ? [] : pressSteps(command), step, () =>
      runPressed(command),
    );
  }, [pressed, reduced]);

  /** 出力の行を押したとき。打ちかけの文字は残す */
  const press = useCallback(
    (command: string) => {
      if (busy) return;
      follow();
      setPressed({ command });
    },
    [busy, follow],
  );

  /** 候補を選んだとき。打ちかけの文字の続きを選んだことになるので、打ちかけの文字は消す */
  const choose = ({ line, unfinished }: CompletionItem) => {
    if (unfinished) return change(line);
    change("");
    press(line === JOKE_ITEM ? pickOne(RANDOM_COMMANDS) : line);
  };

  const submit = () => {
    if (busy) return;
    const item = picked === undefined ? undefined : completion?.items[picked];
    if (item && (item.unfinished || item.line === JOKE_ITEM)) {
      return choose(item);
    }
    change("");
    run(draft);
  };

  /** Tab と矢印で、候補を1つ動く */
  const movePick = (step: 1 | -1) => {
    if (!completion) return;
    const { items } = completion;
    const index = nextIndex(items.length, picked, step);
    pick(index, items[index]?.line ?? draft);
  };

  useImperativeHandle(ref, () => ({
    print: (added) => dispatch({ type: "printed", lines: added }),
    run: (command, opening) => {
      // 続けて押しても、走っているものは打ち直さない
      if (isRunning(command, playing?.name)) return;
      if (booting) finishBoot();
      if (isPlaying) stopPlaying();
      let from = shell;
      for (const step of wayIn(shell)) from = { ...from, ...run(step, from) };
      follow();
      setPressed({ command, opening });
    },
  }));

  useInterrupt({
    playing: isPlaying,
    busy,
    place: shell.place,
    draft,
    input,
    onStop: stopPlaying,
    onErase: () => change(""),
    onExit: () => run(EXIT_CLAUDE),
  });

  /** マウスで押したあとは、続けて打てるように打つ所へ戻す。キーボードで押したときと、指では動かさない */
  const returnToInput = ({ detail }: MouseEvent) => {
    if (detail > 0 && !isTouch()) input.current?.focus({ preventScroll: true });
  };

  const pressKey = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (isComposing(event.nativeEvent)) return;
    const { key, shiftKey } = event;
    if (key === "Tab" && pressed) {
      // 打って見せている間は候補が消える。続けて選ぶつもりの Tab で、ほかの部品へ飛ばさない
      event.preventDefault();
    } else if (key === "Tab") {
      // 候補が出ていないときと、選ぶ前の Shift+Tab では、ほかの部品へ抜けられるようにする
      if (!completion || (shiftKey && picked === undefined)) return;
      event.preventDefault();
      movePick(shiftKey ? -1 : 1);
    } else if (key === "ArrowUp" || key === "ArrowDown") {
      event.preventDefault();
      const step = key === "ArrowUp" ? -1 : 1;
      if (picked !== undefined) movePick(step);
      // `claude` に、シェルの履歴は出さない
      else if (!busy && !inClaude) {
        moveHistory(step);
        follow();
      }
    } else if (key === "Escape" && !busy) {
      closeList();
    }
  };

  const shown = busy ? typing : draft;
  return (
    <div
      className="terminal"
      data-mode={booting || isPlaying ? "flowing" : shell.place}
      onMouseDownCapture={onPress}
      {...focusFallback}
    >
      <div
        ref={box}
        className="terminal-scroll"
        onScroll={onScroll}
        onClick={(event) => {
          // 空いている所を押しても打てるようにする。文字を選んでいるときは邪魔しない
          if (window.getSelection()?.isCollapsed) returnToInput(event);
        }}
      >
        <div ref={content}>
          <div
            role="log"
            aria-label="ターミナルの出力"
            aria-live={announcing && !quiet ? "polite" : "off"}
          >
            {lines.map(({ id, line }) => (
              <OutputRow
                key={id}
                line={line}
                disabled={busy}
                onCommand={press}
              />
            ))}
            {thinking && <Thinking word={thinking} />}
            <Spinner
              waiting={reading[0] ?? (loading ? target : null)}
              offline={offline}
            />
          </div>
          <PromptLine
            ref={input}
            place={booting ? "host" : shell.place}
            draft={draft}
            shown={shown}
            caret={busy ? shown.length : caret}
            busy={busy}
            readOnly={booting || isPlaying}
            // 猫が打っている間は、打っている文字のほうを見せる
            running={playing && !inClaude && !typing ? playing.name : null}
            listId={completion ? listId : undefined}
            pickedId={
              completion && picked !== undefined
                ? optionId(listId, picked)
                : undefined
            }
            onChange={(text, at) => {
              change(text, at);
              // 上に遡っていても、打ったら、打つ行と候補を見せる
              follow();
            }}
            onCaret={setCaret}
            onFocus={({ currentTarget }) => {
              onFocus();
              reopenList();
              // 打つ行を選んだら、下に出る候補まで見せる
              followIfSeen(currentTarget);
            }}
            onBlur={onBlur}
            onSubmit={submit}
            onKeyDown={pressKey}
          />
          {completion && (
            <CompletionList
              // 打つたびに作り直して、下へ送ってあっても先頭から見せる
              key={`${completion.title}:${completion.word}`}
              id={listId}
              completion={completion}
              picked={picked}
              onChoose={choose}
            />
          )}
        </div>
      </div>
      {booting && <StopButton onClick={finishBoot}>起動をスキップ</StopButton>}
      {isPlaying && <StopButton onClick={stopPlaying}>^C 止める</StopButton>}
      {/* 起動演出とスクリプトは読み上げず、済んだことだけを伝える */}
      <p role="status" className="sr-only">
        {quiet
          ? ""
          : played
            ? `${played} が終わりました`
            : "ターミナルが起動しました"}
      </p>
    </div>
  );
}
