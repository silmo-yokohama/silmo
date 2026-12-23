// 仕様: SCR-common
// 設計: ARC-layers, ARC-pages
import type { ReactNode } from "react";

import { baseName } from "@/domain/files";
import { SHARE_SIZE, type ShareCard } from "@/domain/share";
import { SITE_URL } from "@/domain/site";

/** 画面と同じ色。画像では CSS の変数を使えないので写し、ずれは colors.test.ts で見つける */
export const SHARE_COLORS = {
  editor: "#1f1f1f",
  panel: "#181818",
  line: "#2b2b2b",
  "line-active": "#0078d4",
  "line-number": "#8d8d8d",
  bright: "#ffffff",
  muted: "#9d9d9d",
  link: "#4daafc",
  "file-md": "#519aba",
  "tok-key": "#569cd6",
  "tok-string": "#ce9178",
  button: "#0078d4",
  "button-ink": "#ffffff",
} as const;

const PADDING = 44;
const LINE_NUMBER_WIDTH = 72;
const TITLE_WIDTH = SHARE_SIZE.width - PADDING * 2 - LINE_NUMBER_WIDTH;
const NAME_WIDTH = 170;
const VALUE_WIDTH = TITLE_WIDTH - NAME_WIDTH;

const BADGE = "MD";
const BRANCH = "main";
const HOST = new URL(SITE_URL).host;

const breadcrumb = (file: string) => ["silmo", ...file.split("/")].join(" › ");

/** 画像に出る文字を、重なりなしで全部並べたもの。フォントを、この文字だけに絞って取る */
export function cardText({ file, heading, facts }: ShareCard): string {
  const texts = [
    BADGE,
    BRANCH,
    HOST,
    breadcrumb(file),
    heading.text,
    ...facts.flatMap(({ name, value }) => [name, value]),
    // 行番号と、項目の名前の後ろと、入りきらない文の終わり
    "0123456789:…",
  ];
  return [...new Set(texts.join(""))].sort().join("");
}

/**
 * 題の文字の大きさ（px）。1行に入るなら1行にして、最後の1文字だけが次の行に落ちないようにする。
 * 入らなければ、3行に収まるように小さくする。それでも入らない分は省く
 */
function titleSize(title: string): number {
  const oneLine = Math.floor(TITLE_WIDTH / title.length);
  if (oneLine >= 48) return Math.min(oneLine, 68);
  return title.length <= 32 ? 58 : 48;
}

/** 行番号と、その行の中身 */
function Row({ number, children }: { number: number; children?: ReactNode }) {
  return (
    <div style={{ display: "flex" }}>
      <div
        style={{
          width: LINE_NUMBER_WIDTH,
          paddingTop: 5,
          fontSize: 24,
          color: SHARE_COLORS["line-number"],
        }}
      >
        {String(number)}
      </div>
      <div style={{ display: "flex", flex: 1 }}>{children}</div>
    </div>
  );
}

function Heading({ kind, text }: ShareCard["heading"]) {
  return kind === "art" ? (
    <div
      style={{
        fontSize: 38,
        lineHeight: 1.15,
        whiteSpace: "pre",
        color: SHARE_COLORS.link,
      }}
    >
      {text}
    </div>
  ) : (
    <div
      style={{
        display: "block",
        lineClamp: 3,
        fontFamily: "text",
        fontSize: titleSize(text),
        lineHeight: 1.3,
        // 区切りのない長い英字も、画像の外へはみ出させない
        wordBreak: "break-word",
        color: SHARE_COLORS.bright,
      }}
    >
      {text}
    </div>
  );
}

/** 共有したときの画像。エディタでそのファイルを開いた画面に見せる */
export function ShareImage({ card }: { card: ShareCard }) {
  const { file, heading, facts } = card;
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        background: SHARE_COLORS.editor,
        fontFamily: "code, text",
      }}
    >
      <div
        style={{
          display: "flex",
          height: 68,
          background: SHARE_COLORS.panel,
          borderBottom: `2px solid ${SHARE_COLORS.line}`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            height: 68,
            padding: "0 32px",
            borderTop: `4px solid ${SHARE_COLORS["line-active"]}`,
            background: SHARE_COLORS.editor,
            color: SHARE_COLORS.bright,
            fontSize: 26,
          }}
        >
          <span style={{ color: SHARE_COLORS["file-md"], fontSize: 20 }}>
            {BADGE}
          </span>
          {baseName(file)}
        </div>
      </div>
      <div
        style={{
          display: "flex",
          padding: `18px ${PADDING}px 0`,
          color: SHARE_COLORS.muted,
          fontSize: 22,
        }}
      >
        {breadcrumb(file)}
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          flex: 1,
          gap: 18,
          padding: `0 ${PADDING}px`,
        }}
      >
        <Row number={1}>
          <Heading {...heading} />
        </Row>
        <Row number={2} />
        {facts.map(({ name, value }, index) => (
          <Row key={name} number={index + 3}>
            <div style={{ display: "flex", fontSize: 29 }}>
              <span
                style={{ width: NAME_WIDTH, color: SHARE_COLORS["tok-key"] }}
              >
                {`${name}:`}
              </span>
              <div
                style={{
                  display: "block",
                  lineClamp: 1,
                  maxWidth: VALUE_WIDTH,
                  color: SHARE_COLORS["tok-string"],
                }}
              >
                {value}
              </div>
            </div>
          </Row>
        ))}
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: 52,
          padding: `0 ${PADDING}px`,
          background: SHARE_COLORS.button,
          color: SHARE_COLORS["button-ink"],
          fontSize: 23,
        }}
      >
        <span>{BRANCH}</span>
        <span>{HOST}</span>
      </div>
    </div>
  );
}
