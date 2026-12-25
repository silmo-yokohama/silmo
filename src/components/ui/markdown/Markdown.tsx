// 仕様: 全体
import { TextLink } from "../TextLink";
import { type Inline, parseMarkdown } from "./parse";

type Props = {
  source: string;
  /** 文に書いたリンクの行き先を、画面の住所に変える */
  toHref: (href: string) => string;
};

/** Markdown を画面に描く。文字は React が無害にするので、HTML は差し込めない */
export function Markdown({ source, toHref }: Props) {
  const draw = (content: readonly Inline[]) =>
    content.map((part, index) =>
      typeof part === "string" ? (
        part
      ) : (
        // 文の途中のリンクは、色だけだと見分けにくいので、下線も引く
        <TextLink key={index} href={toHref(part.href)} className="underline">
          {part.text}
        </TextLink>
      ),
    );
  return parseMarkdown(source).map((block, index) => {
    if ("content" in block) {
      const { tag: Tag, content } = block;
      return <Tag key={index}>{draw(content)}</Tag>;
    }
    const { tag: Tag, items } = block;
    return (
      <Tag key={index}>
        {items.map((item, itemIndex) => (
          <li key={itemIndex}>{draw(item)}</li>
        ))}
      </Tag>
    );
  });
}
