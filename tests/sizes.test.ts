// 仕様: SCR-common, SCR-settings
// 設計: ARC-layers
import { readdirSync, readFileSync } from "node:fs";

import { expect, test } from "vitest";

import { WIDE_SCREEN } from "@/components/ui/wide-screen";
import { BODY_HEIGHT, INITIAL_TERMINAL_HEIGHT } from "@/domain/terminal-height";
import { SIDE_SHARE } from "@/domain/side-width";
import { TEXT_ZOOM } from "@/features/layout/settings/appearance-script";

const read = (path: string) =>
  readFileSync(new URL(`../src/${path}`, import.meta.url), "utf8");

/** ブラウザの標準の文字の大きさ（px）。rem を px に直すのに使う */
const ROOT_FONT = 16;

/** その文字が書いてある CSS の名前。全部の CSS から探す */
const cssWith = (words: string) =>
  readdirSync(new URL("../src/", import.meta.url), {
    recursive: true,
    encoding: "utf8",
  }).filter((name) => name.endsWith(".css") && read(name).includes(words));

/** CSS から、1つのクラスの中身だけを取り出す */
const rule = (css: string, name: string) =>
  css.split(`\n  .${name} {`)[1]?.split("\n  }")[0] ?? "";

const frame = read("features/layout/frame.css");
const terminal = read("features/layout/terminal/terminal.css");

test("本文に残す高さは、ターミナルを動かせる範囲の計算と同じにする", () => {
  expect(rule(frame, "editor-pane")).toContain(
    `min-height: min(${BODY_HEIGHT.fonts}rem, ${BODY_HEIGHT.share * 100}%);`,
  );
});

test("ターミナルの最初の高さは、読み上げに最初に伝える高さと同じにする", () => {
  expect(rule(terminal, "terminal-panel")).toContain(
    `height: max(var(--terminal-height, ${INITIAL_TERMINAL_HEIGHT.value}px), `,
  );
});

test("ターミナルの高さは、PC でもスマホでも、打つ行と候補の1件が見える高さより低くしない", () => {
  const heights = rule(terminal, "terminal-panel").match(/ height: .*;/g);
  expect(heights).toHaveLength(2);
  for (const height of heights ?? []) {
    expect(height).toMatch(
      /^ height: max\(.*, var\(--terminal-least, 0px\)\);$/,
    );
  }
});

const globals = read("app/globals.css");

test("選んだ文字の大きさを、本文、ソース、ターミナル、演出を止めるボタンに効かせる", () => {
  expect(globals).toContain(`${TEXT_ZOOM}: 1;`);
  expect(globals).toContain(`--text-grow: max(1, var(${TEXT_ZOOM}));`);
  expect(rule(frame, "editor-pane")).toContain(`zoom: var(${TEXT_ZOOM});`);
  expect(rule(terminal, "terminal-scroll")).toContain(
    `zoom: var(${TEXT_ZOOM});`,
  );
  expect(rule(terminal, "terminal-stop")).toContain("zoom: var(--text-grow);");
});

test("中身を拡大できないブラウザでは、まわりの大きさも変えない", () => {
  expect(globals).toMatch(
    /@supports not \(zoom: 1\) \{\s+:root \{\s+--text-zoom: 1 !important;/,
  );
});

test("文字を大きくしたら、打つ行と候補と、演出を止めるボタンに残す高さも、どの画面でも同じだけ増やす", () => {
  /** PC、スマホ、低い画面の PC とスマホ */
  const heights = (name: string) =>
    [
      ...terminal.matchAll(
        new RegExp(`\\n( +)\\.${name} \\{(.*?)\\n\\1\\}`, "gs"),
      ),
    ]
      .map(([, , body = ""]) => body)
      .flatMap((body) => body.match(/min-height: [^;]*;/g) ?? []);
  // 画面ごとの違いは、--least-rows と --box-space で持つ
  expect(heights("terminal-scroll")).toHaveLength(1);
  for (const height of heights("terminal-scroll")) {
    expect(height).toContain(`* var(${TEXT_ZOOM})`);
  }
  expect(heights("terminal-stop")).toHaveLength(4);
  for (const height of heights("terminal-stop")) {
    expect(height).toContain("* var(--text-grow)");
  }
});

test("文字を小さくしても、打つ欄は16px より小さくしない。iPhone の Safari が画面を拡大するため", () => {
  expect(globals).toContain(`--unshrink: max(1, 1 / var(${TEXT_ZOOM}));`);
  expect(globals).toContain(
    "--input-size: calc(max(16px, 1rem) * var(--unshrink));",
  );
  for (const css of [
    "features/layout/settings/settings.css",
    "features/layout/extensions/extensions.css",
    "features/contact/contact.css",
  ]) {
    expect(read(css)).toContain("font-size: var(--input-size);");
  }
  const input = rule(terminal, "terminal-input");
  expect(input.match(/font-size: .*;/g)).toEqual([
    "font-size: calc(1rem * var(--unshrink));",
    "font-size: calc(16px * var(--unshrink));",
  ]);
  // 欄の文字を大きくした分だけ、縮めて重ねる
  expect(input.match(/--shrink: .*;/g)).toEqual([
    "--shrink: calc(12 / 16 / var(--unshrink));",
    "--shrink: calc(13 / 16 / var(--unshrink));",
  ]);
});

test("タブは、4文字の幅で見せる", () => {
  expect(read("components/ui/code/code.css")).toContain("tab-size: 4;");
});

test("ターミナルのいちばん低い高さは、見出し、打つ行、候補の見出しと1件、余白と、上の線を足したものと同じにする", () => {
  const size = (name: string, pattern: RegExp) =>
    (pattern.exec(rule(terminal, name)) ?? []).slice(1).map(Number);
  const [head = NaN] = size("terminal-head", /md:h-\[(\d+)px\]/);
  const [font = NaN] = size("terminal-scroll", /md:text-\[(\d+)px\]/);
  const [line = NaN] = size("terminal", /--leading: ([\d.]+);/);
  const [under = NaN] = size("terminal", /--completion-space: ([\d.]+)rem;/);
  const [top = NaN] = size("terminal", /--box-top: ([\d.]+)rem;/);
  const [bottom = NaN] = size("terminal", /--box-bottom: ([\d.]+)rem;/);
  // PC では、打つ行、候補の見出し、候補の1件が、どれも1行の高さになる
  expect(rule(terminal, "terminal")).toMatch(
    /@variant md \{\s+--prompt-least: var\(--line\);\s+--completion-row: var\(--line\);/,
  );
  // 下で足すものと、CSS の計算の形を合わせる。--prompt-row は、`claude` の入力欄でなければ --prompt-least
  for (const [name, sum] of [
    ["terminal", "--line: calc(var(--leading) * 1em);"],
    ["terminal", "--prompt-row: var(--prompt-least);"],
    [
      "terminal",
      "--least-rows: calc( var(--prompt-row) + var(--line) + var(--completion-row) + var(--completion-space) );",
    ],
    ["terminal", "--box-space: calc(var(--box-top) + var(--box-bottom));"],
    [
      "terminal-scroll",
      "min-height: calc( var(--least-rows) * var(--text-zoom) + var(--box-space) * var(--text-grow) );",
    ],
  ] as const) {
    expect(rule(terminal, name).replace(/\s+/g, " ")).toContain(sum);
  }
  const topLine = /border-t /.test(rule(terminal, "terminal-panel")) ? 1 : 0;
  const least =
    topLine + head + 3 * line * font + (under + top + bottom) * ROOT_FONT;
  expect(INITIAL_TERMINAL_HEIGHT.min).toBe(Math.round(least));
});

test("スマホの候補の行は28px にする。打つ行と候補の寸法は、低い高さの計算と同じ変数で決める", () => {
  // SCR-terminal の「候補」
  expect(rule(terminal, "terminal")).toContain(
    `--completion-row: ${28 / ROOT_FONT}rem;`,
  );
  for (const [name, declaration] of [
    ["terminal-prompt", "min-height: var(--prompt-least);"],
    ["terminal-prompt", "padding-block: var(--claude-space);"],
    ["terminal-prompt", "border-block-width: var(--claude-line);"],
    ["terminal-scroll", "padding-block: var(--box-top) var(--box-bottom);"],
    ["terminal-scroll", "line-height: var(--leading);"],
    ["completion", "padding-bottom: var(--completion-space);"],
    ["completion-row", "min-height: var(--completion-row);"],
  ] as const) {
    expect(rule(terminal, name)).toContain(declaration);
  }
});

test("低い画面でも、出力の箱と claude の入力欄の余白は、高さの計算と同じ変数で決める", () => {
  const short = terminal.split("\n  @variant short {")[1] ?? "";
  expect(short).toMatch(
    /\.terminal \{\s+--box-top: 0rem;\s+--box-bottom: 0rem;\s+--claude-space: 0rem;\s+\}/,
  );
  expect(short).not.toContain("py-0");
});

test("左の列の幅の上限は、動かせる範囲の計算と同じにする", () => {
  expect(rule(frame, "side-panel")).toContain(
    `md:max-w-[${SIDE_SHARE * 100}vw]`,
  );
});

test("スマホのステータスバーの「ターミナル」は、出しているとき以外は、JavaScript が動き出す前も目立つ色にする", () => {
  // 動き出す前の HTML には aria-expanded がない。="false" で当てると、開いた直後だけ色が変わる
  expect(rule(frame, 'status-terminal:not([aria-expanded="true"])')).toContain(
    "@apply max-md:text-bright;",
  );
  expect(read("features/layout/EditorFrame.tsx")).toContain(
    'className="status-button status-terminal ',
  );
});

test("高さの低い画面の境目は、1か所だけに書く", () => {
  // SCR-common の「高さの低い画面」は400px 未満
  expect(globals).toContain(
    `@custom-variant short (@media (height < ${400 / ROOT_FONT}rem));`,
  );
  for (const css of [frame, terminal]) {
    expect(css).toContain("@variant short {");
  }
  expect(cssWith("(height")).toEqual(["app/globals.css"]);
});

test("PC とスマホの境目は、Tailwind の md と同じにする", () => {
  const theme = read("../node_modules/tailwindcss/theme.css");
  expect(/breakpoint-md: (\S+);/.exec(theme)?.[1]).toBe(WIDE_SCREEN);

  // サイトの @theme で上書きすると、上の値と違う幅で切り替わる
  expect(cssWith("--breakpoint-")).toEqual([]);

  // CSS では md と max-md を使い、数字を書かない
  expect(cssWith(WIDE_SCREEN)).toEqual([]);
});
