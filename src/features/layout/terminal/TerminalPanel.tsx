"use client";
// 仕様: SCR-common, SCR-terminal, SCR-settings
// 設計: ARC-guards, ARC-pages
import type { ComponentProps, CSSProperties, RefObject } from "react";

import { CLARITY_MASK } from "@/components/ui/clarity-marks";
import { Icon } from "@/components/ui/Icon";
import { ResizeHandle } from "@/components/ui/ResizeHandle";

import { Terminal } from "./Terminal";
import { useTerminalHeight } from "./useTerminalHeight";

type Props = {
  id: string;
  panel: RefObject<HTMLElement | null>;
  /** 高さを分け合う、本文の箱 */
  body: RefObject<HTMLElement | null>;
  /** まだ決まっていなければ `undefined`（useTerminalOpen） */
  open: boolean | undefined;
  onHide: () => void;
  terminal: Omit<ComponentProps<typeof Terminal>, "shown">;
};

/** 下のパネル。高さを変えられ、隠せる */
export function TerminalPanel(props: Props) {
  const { id, panel, body, open, onHide, terminal } = props;
  const { height, shown, resize } = useTerminalHeight(panel, body);
  return (
    <section
      ref={panel}
      // 打った文字が、行と候補に出る
      {...CLARITY_MASK}
      id={id}
      aria-label="ターミナル"
      // 決まるまでは、幅で出し分ける。スマホで一瞬だけ見えて、本文がずれるのを防ぐ
      className={`terminal-panel ${open === undefined ? "max-md:hidden" : ""}`}
      // 隠しても消さない。行と、打ちかけの文字を残すため
      hidden={open === false}
      style={
        {
          "--terminal-least": `${shown.min}px`,
          ...(height !== null && { "--terminal-height": `${height}px` }),
        } as CSSProperties
      }
    >
      <ResizeHandle
        label="ターミナルの高さ"
        controls={id}
        orientation="horizontal"
        {...shown}
        onChange={resize}
      />
      <div className="terminal-head">
        <h2 className="terminal-title">ターミナル</h2>
        <button
          type="button"
          className="icon-button md:size-7"
          aria-label="ターミナルを隠す"
          onClick={onHide}
        >
          <Icon name="down" size={18} />
        </button>
      </div>
      <Terminal {...terminal} shown={open === true} />
    </section>
  );
}
