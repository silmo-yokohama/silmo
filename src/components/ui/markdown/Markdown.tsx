// 仕様: 全体
import { TextLink } from "../TextLink";
import { type Inline, parseMarkdown, parseParagraphs } from "./parse";

/** 文に書いたリンクの行き先を、画面の住所に変える。リンクにしない行き先なら `undefined` */
type ToHref = (href: string) => string | undefined;
type Props = { source: string; toHref: ToHref };

/** Markdown を画面に描く。文字は React が無害にするので、HTML は差し込めない */
export function Markdown({ source, toHref }: Props) {
  return parseMarkdown(source).map((block, index) => {
    if ("content" in block) {
      const { tag: Tag, content } = block;
      return <Tag key={index}>{drawInline(content, toHref)}</Tag>;
    }
    const { tag: Tag, items } = block;
    return (
      <Tag key={index}>
        {items.map((item, itemIndex) => (
          <li key={itemIndex}>{drawInline(item, toHref)}</li>
        ))}
      </Tag>
    );
  });
}

/** 段落と、文の中のリンクだけを描く。見出しと箇条書きの見た目がない所で使う */
export function Paragraphs({ source, toHref }: Props) {
  return parseParagraphs(source).map((content, index) => (
    <p key={index}>{drawInline(content, toHref)}</p>
  ));
}

function drawInline(content: readonly Inline[], toHref: ToHref) {
  return content.map((part, index) => {
    if (typeof part === "string") return part;
    const href = toHref(part.href);
    if (href === undefined) return part.text;
    // 文の途中のリンクは、色だけだと見分けにくいので、下線も引く
    return (
      <TextLink key={index} href={href} className="underline">
        {part.text}
      </TextLink>
    );
  });
}
