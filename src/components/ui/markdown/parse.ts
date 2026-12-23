// 仕様: 全体

/** 文の中の並び。文字か、リンク */
export type Inline = string | { text: string; href: string };
export type Block = { tag: "h1" | "h2" | "p"; content: Inline[] };

const LINK = /\[([^\]]+)\]\(([^()\s]+)\)/g;

function parseInline(text: string): Inline[] {
  const parts: Inline[] = [];
  let last = 0;
  for (const match of text.matchAll(LINK)) {
    const [whole, label = "", href = ""] = match;
    if (match.index > last) parts.push(text.slice(last, match.index));
    parts.push({ text: label, href });
    last = match.index + whole.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

/**
 * 小さい Markdown の読み取り。自分で書いた文だけを相手にするので、使う書き方だけに絞る。
 * 空の行で区切った見出し（2段まで）と段落、文の中のリンク。ほかの書き方は、ただの文字として残す
 */
export function parseMarkdown(source: string): Block[] {
  return source
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter((block) => block !== "")
    .map((block) => {
      const [, marks, title] = /^(#{1,2}) (.+)$/.exec(block) ?? [];
      return marks && title
        ? { tag: marks === "#" ? "h1" : "h2", content: parseInline(title) }
        : { tag: "p", content: parseInline(block) };
    });
}
