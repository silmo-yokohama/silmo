// 仕様: 全体

/** 文の中の並び。文字か、リンク */
export type Inline = string | { text: string; href: string };
export type Block =
  | { tag: "h1" | "h2" | "p"; content: Inline[] }
  /** 番号の付いた箇条書きと、付かないもの。`items` は1項目ずつ */
  | { tag: "ol" | "ul"; items: Inline[][] };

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

/** 箇条書きの頭の印。番号は、ブラウザが1から振る */
const LISTS = [
  { tag: "ol", mark: /^\d+\. / },
  { tag: "ul", mark: /^- / },
] as const;

function parseBlock(block: string): Block {
  const [, marks, title] = /^(#{1,2}) (.+)$/.exec(block) ?? [];
  if (marks && title) {
    return { tag: marks === "#" ? "h1" : "h2", content: parseInline(title) };
  }
  const lines = block.split("\n");
  // 1行でも違う形が混じっていたら、段落のまま残す
  const list = LISTS.find(({ mark }) => lines.every((line) => mark.test(line)));
  if (!list) return { tag: "p", content: parseInline(block) };
  const { tag, mark } = list;
  return {
    tag,
    items: lines.map((line) => parseInline(line.replace(mark, ""))),
  };
}

/** 空の行で区切る */
const splitBlocks = (source: string) =>
  source
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter((block) => block !== "");

/**
 * 小さい Markdown の読み取り。自分で書いた文だけを相手にするので、使う書き方だけに絞る。
 * 空の行で区切った見出し（2段まで）、段落、1段の箇条書きと、文の中のリンク。ほかの書き方は、ただの文字として残す
 */
export const parseMarkdown = (source: string): Block[] =>
  splitBlocks(source).map(parseBlock);

/** 段落と、文の中のリンクだけの読み取り。見出しや箇条書きの印は、ただの文字として残す */
export const parseParagraphs = (source: string): Inline[][] =>
  splitBlocks(source).map(parseInline);
