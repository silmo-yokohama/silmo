// 仕様: 全体

/**
 * 小さい Markdown の読み取り。自分で組み立てた文だけを相手にするので、使う書き方だけに絞る。
 * 見出し、段落、箇条書き、引用と、太字、コード、リンク。HTML はただの文字として扱う
 */
export type Inline =
  | { type: 'text' | 'strong' | 'code'; text: string }
  | { type: 'link'; text: string; href: string };

export type Block =
  | { type: 'heading'; level: 1 | 2 | 3; content: Inline[] }
  | { type: 'paragraph' | 'quote'; content: Inline[] }
  | { type: 'list'; items: Inline[][] };

const INLINE = /\*\*([^*]+)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^()\s]+)\)/g;

export function parseInline(text: string): Inline[] {
  const parts: Inline[] = [];
  let last = 0;
  for (const match of text.matchAll(INLINE)) {
    if (match.index > last) parts.push({ type: 'text', text: text.slice(last, match.index) });
    const [whole, strong, code, label, href] = match;
    if (strong) parts.push({ type: 'strong', text: strong });
    else if (code) parts.push({ type: 'code', text: code });
    else parts.push({ type: 'link', text: label, href });
    last = match.index + whole.length;
  }
  if (last < text.length) parts.push({ type: 'text', text: text.slice(last) });
  return parts;
}

export function parseMarkdown(source: string): Block[] {
  const blocks: Block[] = [];
  let list: Inline[][] | null = null;
  for (const line of source.split('\n')) {
    if (line.startsWith('- ')) {
      if (!list) blocks.push({ type: 'list', items: (list = []) });
      list.push(parseInline(line.slice(2)));
      continue;
    }
    list = null;
    if (line.trim() === '') continue;
    const heading = /^(#{1,3}) (.+)$/.exec(line);
    if (heading) {
      const level = heading[1].length as 1 | 2 | 3;
      blocks.push({ type: 'heading', level, content: parseInline(heading[2]) });
    } else if (line.startsWith('> ')) {
      blocks.push({ type: 'quote', content: parseInline(line.slice(2)) });
    } else {
      blocks.push({ type: 'paragraph', content: parseInline(line) });
    }
  }
  return blocks;
}
