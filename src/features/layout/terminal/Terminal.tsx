"use client";
// 仕様: SCR-common, SCR-terminal, SCR-play, SCR-settings
// 設計: ARC-pages
import {
  type KeyboardEvent,
  type MouseEvent,
  type Ref,
  useCallback,
  useEffect,
  useEffectEvent,
  useImperativeHandle,
  useReducer,
  useRef,
  useState,
} from "react";

import { CLARITY_MASK } from "@/components/ui/clarity-marks";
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
import { candidates, complete, JOKE_BUTTON } from "@/domain/terminal/input";
import { RANDOM_COMMANDS } from "@/domain/terminal/jokes";
import {
  type Shell,
  type Step,
  type TerminalData,
  text,
} from "@/domain/terminal/lines";

import { isRunning, wayIn } from "@/domain/terminal/way-in";

import { getSettings, useSettings } from "../settings/settings-store";
import { useReducedMotion } from "../useReducedMotion";
import { Candidates } from "./Candidates";
import { isComposing } from "./is-composing";
import { isTouch } from "./is-touch";
import { OutputRow } from "./OutputRow";
import { PromptLine } from "./PromptLine";
import { readSource } from "./read-source";
import { RetryButton } from "./RetryButton";
import { Spinner } from "./Spinner";
import { Thinking } from "./Thinking";
import { INITIAL_STATE, terminalReducer } from "./terminal-state";
import { useDraft } from "./useDraft";
import { useFocusFallback } from "./useFocusFallback";
import { useFollowBottom } from "./useFollowBottom";
import { useInterrupt } from "./useInterrupt";
import type { Print, TerminalLine } from "./usePrint";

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
  const { draft, caret, setCaret, change, moveHistory } = useDraft(
    input,
    history,
  );
  const chips = useRef<HTMLDivElement>(null);
  const { box, content, follow, onScroll } = useFollowBottom();
  const focusFallback = useFocusFallback(input);

  // ツリー、タブ、リンク、戻る・進むのどれで開いても、`code` を打った行を出す
  const [seenTarget, setSeenTarget] = useState(target);
  if (seenTarget !== target) {
    setSeenTarget(target);
    // 打って見せている間にほかの所で開いたら、あとから開いたほうを残す
    setPressed((running) => (running?.opening === target ? running : null));
    // ない住所へ戻ったときは、開いたファイルがない
    if (data.files.some(({ file }) => file === target)) {
      dispatch({ type: "opened", file: target });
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
    dispatch({ type: "ran", command, result, target });
    if (result.cat) void showSource(result.cat);
    if (result.branch) onSwitchBranch(result.branch);
    if (result.open) {
      onOpen(result.open);
      // スマホでは、開いたファイルが見えるようにキーボードをしまう
      if (isTouch()) input.current?.blur();
    }
    return result.shell;
  };

  const submit = () => {
    if (busy) return;
    change("");
    run(draft);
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
    if (key === "Tab" && !shiftKey && draft.trim() && !busy) {
      event.preventDefault();
      change(complete(draft, data, shell));
    } else if (key === "ArrowUp" || key === "ArrowDown") {
      event.preventDefault();
      // `claude` に、シェルの履歴は出さない
      if (!busy && !inClaude) moveHistory(key === "ArrowUp" ? -1 : 1);
    } else if (key === "Escape") {
      // 打ちかけで Tab が補完になる間も抜けられるように、次の部品（候補のボタン）へ移す
      chips.current?.querySelector("button")?.focus();
    }
  };

  const shown = busy ? typing : draft;
  return (
    <div className="terminal" {...focusFallback}>
      <div
        ref={box}
        // 打ったコマンドが、行としてここに残る
        {...CLARITY_MASK}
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
            onChange={change}
            onCaret={setCaret}
            onSubmit={submit}
            onKeyDown={pressKey}
          />
        </div>
      </div>
      <Candidates
        ref={chips}
        commands={candidates(draft, data, shell)}
        booting={booting}
        playing={isPlaying}
        busy={busy}
        draft={draft}
        onSkip={finishBoot}
        onStop={stopPlaying}
        onSubmit={(event) => {
          submit();
          returnToInput(event);
        }}
        onPress={(command, event) => {
          if (busy) return;
          // 候補は、打ちかけの文字の続きを選んだことになる
          change("");
          press(command === JOKE_BUTTON ? pickOne(RANDOM_COMMANDS) : command);
          returnToInput(event);
        }}
      />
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
