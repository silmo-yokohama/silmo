// 仕様: 全体

/** 色分けの種類。色は editor.css の `tok-*` にある */
export type TokenKind = 'key' | 'string' | 'number' | 'comment' | 'heading' | 'link' | 'text';
export type Token = { kind: TokenKind; text: string };

export type CodeLanguage =
  | 'markdown'
  | 'yaml'
  | 'json'
  | 'python'
  | 'docker'
  | 'typescript'
  | 'text';

const text = (value: string): Token[] => (value ? [{ kind: 'text', text: value }] : []);

/** YAML の値。括弧とカンマと項目名は分けて色を付ける */
function yamlValue(value: string): Token[] {
  const tokens: Token[] = [];
  const pattern = /("(?:[^"\\]|\\.)*")|([{}[\],]\s*)|(\w+)(: )|([^{}[\],]+)/g;
  for (const match of value.matchAll(pattern)) {
    const [, quoted, mark, key, colon, plain] = match;
    if (quoted) tokens.push({ kind: 'string', text: quoted });
    else if (mark) tokens.push({ kind: 'text', text: mark });
    else if (key) tokens.push({ kind: 'key', text: key }, { kind: 'text', text: colon });
    else tokens.push({ kind: /^\d+(\.\d+)?\s*$/.test(plain) ? 'number' : 'string', text: plain });
  }
  return tokens;
}

function yamlLine(line: string): Token[] {
  if (/^\s*#/.test(line)) return [{ kind: 'comment', text: line }];
  const match = /^(\s*(?:- )?)([^\s:#][^:]*)(:)(\s+)?(.*)$/.exec(line);
  if (!match) return text(line);
  const [, indent, key, colon, space = '', value] = match;
  // 値の中に括弧がなければ、途中のコロン（URL など）で切らない
  const values: Token[] = /^[[{]/.test(value)
    ? yamlValue(value)
    : value
      ? [{ kind: /^\d+$/.test(value) ? 'number' : 'string', text: value }]
      : [];
  return [...text(indent), { kind: 'key', text: key }, ...text(colon + space), ...values];
}

function markdownInline(line: string): Token[] {
  const tokens: Token[] = [];
  let last = 0;
  for (const match of line.matchAll(/(\[[^\]]+\])(\([^()\s]+\))|(`[^`]+`)|(\*\*[^*]+\*\*)/g)) {
    tokens.push(...text(line.slice(last, match.index)));
    const [whole, label, href, code, strong] = match;
    if (label) tokens.push({ kind: 'string', text: label }, { kind: 'link', text: href });
    else if (code) tokens.push({ kind: 'string', text: code });
    else tokens.push({ kind: 'key', text: strong });
    last = match.index + whole.length;
  }
  return [...tokens, ...text(line.slice(last))];
}

function markdownLine(line: string): Token[] {
  if (/^#{1,6} /.test(line)) return [{ kind: 'heading', text: line }];
  if (line.startsWith('> ')) return [{ kind: 'comment', text: line }];
  const item = /^(- )(\w+)(: )(.*)$/.exec(line);
  if (item) {
    const [, mark, key, colon, rest] = item;
    return [...text(mark), { kind: 'key', text: key }, ...text(colon), ...markdownInline(rest)];
  }
  return markdownInline(line);
}

function jsonLine(line: string): Token[] {
  const tokens: Token[] = [];
  for (const match of line.matchAll(/("(?:[^"\\]|\\.)*")(\s*:)?|(-?\d+(?:\.\d+)?)|([^"\d]+|.)/g)) {
    const [, quoted, colon, number, rest] = match;
    if (quoted) {
      tokens.push({ kind: colon ? 'key' : 'string', text: quoted }, ...text(colon ?? ''));
    } else if (number) tokens.push({ kind: 'number', text: number });
    else tokens.push(...text(rest));
  }
  return tokens;
}

const PYTHON_WORDS =
  'import|from|as|def|return|for|in|if|else|elif|while|with|try|except|raise|break|not|and|or|is|None|True|False';
const PYTHON = new RegExp(
  `(#.*$)|(f?"(?:[^"\\\\]|\\\\.)*")|\\b(${PYTHON_WORDS})\\b|\\b(\\d+(?:\\.\\d+)?)\\b`,
  'g',
);

const TYPESCRIPT_WORDS =
  'type|const|let|var|function|return|new|export|default|import|from|string|number|any|undefined';
const TYPESCRIPT = new RegExp(
  `(//.*$)|('[^']*'|\`[^\`]*\`)|\\b(${TYPESCRIPT_WORDS})\\b|\\b(\\d+(?:\\.\\d+)?)\\b`,
  'g',
);

/** コメント、文字、決まった語、数字の順に4つの組を持つ形で、1行を分ける */
function codeLine(line: string, pattern: RegExp): Token[] {
  const tokens: Token[] = [];
  let last = 0;
  for (const match of line.matchAll(pattern)) {
    const [whole, comment, quoted, word] = match;
    const kind = comment ? 'comment' : quoted ? 'string' : word ? 'key' : 'number';
    tokens.push(...text(line.slice(last, match.index)), { kind, text: whole });
    last = match.index + whole.length;
  }
  return [...tokens, ...text(line.slice(last))];
}

function dockerLine(line: string): Token[] {
  if (line.startsWith('#')) return [{ kind: 'comment', text: line }];
  const [, instruction, rest] = /^([A-Z]+)( .*)$/.exec(line) ?? [];
  return instruction ? [{ kind: 'key', text: instruction }, ...text(rest)] : text(line);
}

/** 1行ごとに色分けする。文字は増やしも減らしもしない */
export function highlight(source: string, language: CodeLanguage): Token[][] {
  const lines = source.replace(/\n$/, '').split('\n');
  // Markdown の頭の `---` から次の `---` までは YAML
  const headEnd = language === 'markdown' && lines[0] === '---' ? lines.indexOf('---', 1) : -1;
  return lines.map((line, i) => {
    if (language === 'markdown' && i <= headEnd) {
      return line === '---' ? [{ kind: 'comment', text: line }] : yamlLine(line);
    }
    if (language === 'markdown') return markdownLine(line);
    if (language === 'yaml') return yamlLine(line);
    if (language === 'json') return jsonLine(line);
    if (language === 'python') return codeLine(line, PYTHON);
    if (language === 'typescript') return codeLine(line, TYPESCRIPT);
    if (language === 'docker') return dockerLine(line);
    return line.startsWith('#') ? [{ kind: 'comment', text: line }] : text(line);
  });
}

/** 行のうち `marked` の所を、色分けを保ったまま切り分ける。見つからなければ何もしない */
export function splitAt(tokens: readonly Token[], marked: string): (Token & { marked: boolean })[] {
  const line = tokens.map((token) => token.text).join('');
  const found = marked ? line.indexOf(marked) : -1;
  const [start, end] = found < 0 ? [0, 0] : [found, found + marked.length];
  let at = 0;
  return tokens.flatMap((token) => {
    const from = at;
    at += token.text.length;
    const cuts = [from, clampTo(start, from, at), clampTo(end, from, at), at];
    return [0, 1, 2].flatMap((i) => {
      const part = line.slice(cuts[i], cuts[i + 1]);
      return part ? [{ kind: token.kind, text: part, marked: i === 1 }] : [];
    });
  });
}

const clampTo = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
