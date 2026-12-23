// 仕様: SCR-common
// 設計: ARC-layers
import { readFileSync } from "node:fs";

import { expect, test } from "vitest";

import { WIDE_SCREEN } from "@/components/ui/wide-screen";
import { BODY_HEIGHT, INITIAL_TERMINAL_HEIGHT } from "@/domain/terminal-height";
import { TREE_SHARE } from "@/domain/tree-width";

const read = (path: string) =>
  readFileSync(new URL(path, import.meta.url), "utf8");

/** CSS から、1つのクラスの中身だけを取り出す */
const rule = (css: string, name: string) =>
  css.split(`\n  .${name} {`)[1]?.split("\n  }")[0] ?? "";

const frame = read("./frame.css");

test("本文に残す高さは、ターミナルを動かせる範囲の計算と同じにする", () => {
  expect(rule(frame, "editor-pane")).toContain(
    `min-height: min(${BODY_HEIGHT.fonts}rem, ${BODY_HEIGHT.share * 100}%);`,
  );
});

test("ターミナルの最初の高さは、読み上げに最初に伝える高さと同じにする", () => {
  expect(rule(read("./terminal/terminal.css"), "terminal-panel")).toContain(
    `height: var(--terminal-height, ${INITIAL_TERMINAL_HEIGHT}px);`,
  );
});

test("ツリーの幅の上限は、動かせる範囲の計算と同じにする", () => {
  expect(rule(frame, "file-tree")).toContain(
    `md:max-w-[${TREE_SHARE * 100}vw]`,
  );
});

test("PC とスマホの境目は、Tailwind の md と同じにする", () => {
  const theme = read("../../../node_modules/tailwindcss/theme.css");
  expect(/breakpoint-md: (\S+);/.exec(theme)?.[1]).toBe(WIDE_SCREEN);
});
