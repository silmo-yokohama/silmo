// 仕様: 全体
import { TextLink } from "../TextLink";
import { parseMarkdown } from "./parse";

type Props = {
  source: string;
  /** 文に書いたリンクの行き先を、画面の住所に変える */
  toHref: (href: string) => string;
};

/** Markdown を画面に描く。文字は React が無害にするので、HTML は差し込めない */
export function Markdown({ source, toHref }: Props) {
  return parseMarkdown(source).map(({ tag: Tag, content }, index) => (
    <Tag key={index}>
      {content.map((part, partIndex) =>
        typeof part === "string" ? (
          part
        ) : (
          // 文の途中のリンクは、色だけだと見分けにくいので、下線も引く
          <TextLink
            key={partIndex}
            href={toHref(part.href)}
            className="underline"
          >
            {part.text}
          </TextLink>
        ),
      )}
    </Tag>
  ));
}
