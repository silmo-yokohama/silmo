// 仕様: SCR-extensions, SCR-settings

/** 全角と半角、大文字と小文字の違いをなくす */
const fold = (text: string) => text.normalize("NFKC").toLowerCase();

/** 空白で区切って打った言葉が、`texts` を合わせた文に全部入っているか。何も打っていなければ、いつも当てはまる */
export function matchesQuery(query: string, texts: readonly string[]): boolean {
  const text = fold(texts.join(" "));
  return fold(query)
    .split(/\s+/)
    .every((word) => text.includes(word));
}
