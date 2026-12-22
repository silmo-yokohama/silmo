// 仕様: 全体
import Link from 'next/link';

import { parseMarkdown, type Inline } from './parse';

type Props = {
  source: string;
  /** リンクの行き先を、画面の住所に変える。外のサイトなら `null` を返す */
  toHref: (href: string) => string | null;
};

/** Markdown をそのまま画面に描く。文字は React が無害にするので、HTML は差し込めない */
export function Markdown({ source, toHref }: Props) {
  const inline = (parts: Inline[]) =>
    parts.map((part, i) => {
      if (part.type === 'strong') return <strong key={i}>{part.text}</strong>;
      if (part.type === 'code') return <code key={i}>{part.text}</code>;
      if (part.type !== 'link') return part.text;
      const href = toHref(part.href);
      return href === null ? (
        <a key={i} href={part.href} target="_blank" rel="noopener noreferrer">
          {part.text}
        </a>
      ) : (
        <Link key={i} href={href} scroll={false}>
          {part.text}
        </Link>
      );
    });

  return parseMarkdown(source).map((block, i) => {
    if (block.type === 'heading') {
      const Tag = `h${block.level}` as const;
      return <Tag key={i}>{inline(block.content)}</Tag>;
    }
    if (block.type === 'list') {
      return (
        <ul key={i}>
          {block.items.map((item, j) => (
            <li key={j}>{inline(item)}</li>
          ))}
        </ul>
      );
    }
    if (block.type === 'quote') {
      return (
        <blockquote key={i}>
          <p>{inline(block.content)}</p>
        </blockquote>
      );
    }
    return <p key={i}>{inline(block.content)}</p>;
  });
}
