// 仕様: 全体

/** 色分けの種類。見た目は code.css の `tok-*` にある */
export type TokenKind =
  | "key"
  | "string"
  | "number"
  | "comment"
  | "heading"
  | "link"
  | "text";
export type Token = { kind: TokenKind; text: string };

export type CodeLanguage = "markdown" | "yaml";

/** 空の文字は、印を付けずに捨てる */
const token = (kind: TokenKind, text: string | undefined): Token[] =>
  text ? [{ kind, text }] : [];

/** YAML の値の種類。日付や版（2024-04、1.2.3）は、数ではなく文字にする */
function kindOf(value: string): TokenKind {
  if (value.trim() === "") return "text";
  return /^\d+(\.\d+)?\s*$/.test(value) ? "number" : "string";
}

/** YAML の、括弧で始まる値。括弧とカンマと項目名は分けて色を付ける */
function yamlCollection(value: string): Token[] {
  const pattern =
    /("(?:[^"\\]|\\.)*")|([{}[\],]\s*)|(\w+)(: )|([^{}[\],"]+|")/g;
  return [...value.matchAll(pattern)].flatMap(
    ([, quoted, mark, key, colon, plain = ""]) => [
      ...token("string", quoted),
      ...token("text", mark),
      ...token("key", key),
      ...token("text", colon),
      ...token(kindOf(plain), plain),
    ],
  );
}

function yamlLine(line: string): Token[] {
  if (/^\s*#/.test(line)) return token("comment", line);
  const match = /^(\s*(?:- )?)([^\s:#][^:]*)(:\s*)(.*)$/.exec(line);
  if (!match) return token("text", line);
  const [, indent, key, colon, value = ""] = match;
  return [
    ...token("text", indent),
    ...token("key", key),
    ...token("text", colon),
    // 値が括弧で始まらなければ、途中のコロン（URL など）で切らない
    ...(/^[[{]/.test(value)
      ? yamlCollection(value)
      : token(kindOf(value), value)),
  ];
}

/** 文の中のリンク、コード、強調を見分ける */
function markdownInline(line: string): Token[] {
  const pattern = /(\[[^\]]+\])(\([^()\s]+\))|(`[^`]+`)|(\*\*[^*]+\*\*)/g;
  const tokens: Token[] = [];
  let last = 0;
  for (const match of line.matchAll(pattern)) {
    const [whole, label, href, code, strong] = match;
    tokens.push(
      ...token("text", line.slice(last, match.index)),
      ...token("string", label ?? code),
      ...token("link", href),
      ...token("key", strong),
    );
    last = match.index + whole.length;
  }
  return [...tokens, ...token("text", line.slice(last))];
}

function markdownLine(line: string): Token[] {
  if (/^#{1,6} /.test(line)) return token("heading", line);
  if (line.startsWith("> ")) return token("comment", line);
  const item = /^(- )(\w+)(: )(.*)$/.exec(line);
  if (!item) return markdownInline(line);
  const [, mark, key, colon, rest = ""] = item;
  return [
    ...token("text", mark),
    ...token("key", key),
    ...token("text", colon),
    ...markdownInline(rest),
  ];
}

/** 1行ごとに色分けする。文字は増やしも減らしもしない */
export function highlight(source: string, language: CodeLanguage): Token[][] {
  const lines = source.replace(/\n$/, "").split("\n");
  if (language === "yaml") return lines.map(yamlLine);
  // Markdown の頭の `---` から次の `---` までは YAML
  const headEnd = lines[0] === "---" ? lines.indexOf("---", 1) : -1;
  return lines.map((line, i) => {
    if (i > headEnd) return markdownLine(line);
    return line === "---" ? token("comment", line) : yamlLine(line);
  });
}
