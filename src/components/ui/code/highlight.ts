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

export type CodeLanguage =
  | "markdown"
  | "yaml"
  | "json"
  | "python"
  | "docker"
  | "typescript"
  | "text";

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

function jsonLine(line: string): Token[] {
  const pattern = /("(?:[^"\\]|\\.)*")(\s*:)?|(-?\d+(?:\.\d+)?)|([^"\d-]+|.)/g;
  return [...line.matchAll(pattern)].flatMap(
    ([, quoted, colon, number, rest]) => [
      ...token(colon ? "key" : "string", quoted),
      ...token("text", colon),
      ...token("number", number),
      ...token("text", rest),
    ],
  );
}

/** コメント、文字、決まった語、数字の順に、4つの組で見分ける */
const codePattern = (comment: string, quoted: string, words: string) =>
  new RegExp(
    `(${comment}.*$)|(${quoted})|\\b(${words})\\b|\\b(\\d+(?:\\.\\d+)?)\\b`,
    "g",
  );

const PYTHON = codePattern(
  "#",
  String.raw`f?"(?:[^"\\]|\\.)*"`,
  "import|from|as|def|return|for|in|if|else|elif|while|with|try|except|raise|break|not|and|or|is|None|True|False",
);
const TYPESCRIPT = codePattern(
  "//",
  "'[^']*'|`[^`]*`",
  "type|const|let|var|function|return|new|export|default|import|from|string|number|any|undefined",
);

function codeLine(line: string, pattern: RegExp): Token[] {
  const tokens: Token[] = [];
  let last = 0;
  for (const match of line.matchAll(pattern)) {
    const [whole, comment, quoted, word, number] = match;
    tokens.push(
      ...token("text", line.slice(last, match.index)),
      ...token("comment", comment),
      ...token("string", quoted),
      ...token("key", word),
      ...token("number", number),
    );
    last = match.index + whole.length;
  }
  return [...tokens, ...token("text", line.slice(last))];
}

/** `#` で始まる行だけをコメントにする */
const textLine = (line: string) =>
  token(line.startsWith("#") ? "comment" : "text", line);

function dockerLine(line: string): Token[] {
  const [, instruction, rest] = /^([A-Z]+)( .*)$/.exec(line) ?? [];
  return instruction
    ? [...token("key", instruction), ...token("text", rest)]
    : textLine(line);
}

/** 前後の行を見なくても色分けできる種類 */
const LINES: Record<
  Exclude<CodeLanguage, "markdown">,
  (line: string) => Token[]
> = {
  yaml: yamlLine,
  json: jsonLine,
  python: (line) => codeLine(line, PYTHON),
  typescript: (line) => codeLine(line, TYPESCRIPT),
  docker: dockerLine,
  text: textLine,
};

/** 1行ごとに色分けする。文字は増やしも減らしもしない */
export function highlight(source: string, language: CodeLanguage): Token[][] {
  const lines = source.replace(/\n$/, "").split("\n");
  if (language !== "markdown") return lines.map(LINES[language]);
  // Markdown の頭の `---` から次の `---` までは YAML
  const headEnd = lines[0] === "---" ? lines.indexOf("---", 1) : -1;
  return lines.map((line, i) => {
    if (i > headEnd) return markdownLine(line);
    return line === "---" ? token("comment", line) : yamlLine(line);
  });
}

/** 行のうち `marked` の所を、色分けを保ったまま切り分ける。見つからなければ、どこにも印を付けない */
export function markText(
  tokens: readonly Token[],
  marked: string,
): (Token & { marked: boolean })[] {
  const line = tokens.map(({ text }) => text).join("");
  const found = marked ? line.indexOf(marked) : -1;
  const [start, end] = found < 0 ? [0, 0] : [found, found + marked.length];
  let from = 0;
  return tokens.flatMap(({ kind, text }) => {
    /** この部分の中での、印の始まりと終わり */
    const [open, close] = [start - from, end - from].map((at) =>
      Math.min(text.length, Math.max(0, at)),
    );
    from += text.length;
    return [
      { kind, text: text.slice(0, open), marked: false },
      { kind, text: text.slice(open, close), marked: true },
      { kind, text: text.slice(close), marked: false },
    ].filter((part) => part.text !== "");
  });
}
