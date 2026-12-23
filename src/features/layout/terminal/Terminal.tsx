"use client";
// 仕様: SCR-common, SCR-terminal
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
import { languageOf } from "@/domain/files";
import {
  bootedLines,
  bootSteps,
  playSteps,
  pressSteps,
} from "@/domain/terminal/boot";
import { runCommand } from "@/domain/terminal/commands";
import { candidates, complete } from "@/domain/terminal/input";
import { type Step, type TerminalData, text } from "@/domain/terminal/lines";

import { useReducedMotion } from "../useReducedMotion";
import { Candidates } from "./Candidates";
import { isTouch } from "./is-touch";
import { OutputRow } from "./OutputRow";
import { PromptLine } from "./PromptLine";
import { readSource } from "./read-source";
import { RetryButton } from "./RetryButton";
import { Spinner } from "./Spinner";
import { INITIAL_STATE, terminalReducer } from "./terminal-state";
import { useDraft } from "./useDraft";
import { useFocusFallback } from "./useFocusFallback";
import { useFollowBottom } from "./useFollowBottom";
import type { Print, TerminalLine } from "./usePrint";

type Props = {
  /** ターミナルの外から行を足す口 */
  ref: Ref<{ print: Print }>;
  data: TerminalData;
  /** 最後に開くと決めたファイル */
  target: string;
  /** 開くのを待っているか */
  loading: boolean;
  offline: boolean;
  onOpen: (file: string) => void;
};

/** ひとことを1つ選ぶ */
const pickMotd = ({ profile: { motd } }: TerminalData) =>
  motd[Math.floor(Math.random() * motd.length)] ?? "";

/** 日本語の変換のためのキーか。Safari は確定の Enter を変換中と言わないので、番号でも見る */
const isComposing = ({ nativeEvent }: KeyboardEvent) =>
  nativeEvent.isComposing || nativeEvent.keyCode === 229;

/** ターミナルの中身。隠しても消さないので、行と打ちかけの文字が残る */
export function Terminal(props: Props) {
  const { ref, data, target, loading, offline, onOpen } = props;
  const reduced = useReducedMotion();
  const [state, dispatch] = useReducer(terminalReducer, INITIAL_STATE);
  const { lines, shell, history, booting, typing, reading } = state;
  /** 押されて、打ったように見せている途中のコマンド */
  const [pressed, setPressed] = useState<string | null>(null);
  const busy = booting || pressed !== null;

  const input = useRef<HTMLInputElement>(null);
  const { draft, caret, setCaret, change, moveHistory } = useDraft(
    input,
    history,
  );
  const chips = useRef<HTMLDivElement>(null);
  const { box, content, follow, onScroll } = useFollowBottom();
  const focusFallback = useFocusFallback(input);

  useImperativeHandle(
    ref,
    () => ({ print: (added) => dispatch({ type: "printed", lines: added }) }),
    [],
  );

  // ツリー、タブ、リンク、戻る・進むのどれで開いても、`code` を打った行を出す
  const [seenTarget, setSeenTarget] = useState(target);
  if (seenTarget !== target) {
    setSeenTarget(target);
    // 打って見せている間にほかの所で開いたら、あとから開いたほうを残す
    setPressed(null);
    // ない住所へ戻ったときは、開いたファイルがない
    if (data.files.some(({ file }) => file === target)) {
      dispatch({ type: "opened", file: target });
    }
  }

  const step = (next: Step) => dispatch({ type: "step", step: next });

  const finishBoot = () =>
    dispatch({
      type: "booted",
      lines: bootedLines(data, pickMotd(data), new Date()),
    });
  const onBooted = useEffectEvent(finishBoot);
  useEffect(() => {
    if (!booting) return;
    return playSteps(reduced ? [] : bootSteps(new Date()), step, onBooted);
  }, [booting, reduced]);

  /** 出力を読み上げるか。起動演出の行がまとめて読まれないように、その行が出たあとに始める */
  const [announcing, setAnnouncing] = useState(false);
  useEffect(() => {
    if (booting) return;
    const timer = setTimeout(() => setAnnouncing(true));
    return () => clearTimeout(timer);
  }, [booting]);

  const showSource = async (file: string) => {
    follow();
    dispatch({ type: "reading", file });
    let added: TerminalLine[];
    try {
      const source = await readSource(file);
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

  const run = (raw: string) => {
    const command = raw.trim();
    const result = runCommand(command, {
      data,
      shell,
      history,
      now: new Date(),
      motd: pickMotd(data),
    });
    follow();
    dispatch({ type: "ran", command, result, target });
    if (result.cat) void showSource(result.cat);
    if (!result.open) return;
    onOpen(result.open);
    // スマホでは、開いたファイルが見えるようにキーボードをしまう
    if (isTouch()) input.current?.blur();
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
    return playSteps(reduced ? [] : pressSteps(pressed), step, () =>
      runPressed(pressed),
    );
  }, [pressed, reduced]);

  /** 出力の行を押したとき。打ちかけの文字は残す */
  const press = useCallback(
    (command: string) => {
      follow();
      setPressed((running) => running ?? command);
    },
    [follow],
  );

  /** マウスで押したあとは、続けて打てるように打つ所へ戻す。キーボードで押したときと、指では動かさない */
  const returnToInput = ({ detail }: MouseEvent) => {
    if (detail > 0 && !isTouch()) input.current?.focus({ preventScroll: true });
  };

  const pressKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (isComposing(event)) return;
    const { key, shiftKey } = event;
    if (key === "Tab" && !shiftKey && draft.trim() && !busy) {
      event.preventDefault();
      change(complete(draft, data, shell));
    } else if (key === "ArrowUp" || key === "ArrowDown") {
      event.preventDefault();
      if (!busy) moveHistory(key === "ArrowUp" ? -1 : 1);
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
            aria-live={announcing ? "polite" : "off"}
          >
            {lines.map(({ id, line }) => (
              <OutputRow
                key={id}
                line={line}
                disabled={busy}
                onCommand={press}
              />
            ))}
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
            readOnly={booting}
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
        busy={busy}
        drafting={draft.trim() !== ""}
        onSkip={finishBoot}
        onSubmit={(event) => {
          submit();
          returnToInput(event);
        }}
        onPress={(command, event) => {
          if (busy) return;
          // 候補は、打ちかけの文字の続きを選んだことになる
          change("");
          press(command);
          returnToInput(event);
        }}
      />
      {/* 起動演出は読み上げず、済んだことだけを伝える */}
      <p role="status" className="sr-only">
        {booting ? "" : "ターミナルが起動しました"}
      </p>
    </div>
  );
}
