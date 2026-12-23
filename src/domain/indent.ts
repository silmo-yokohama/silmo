// 仕様: SCR-settings
// 設計: ARC-pages
import type { Language, Problem } from "./files";
import type { Settings } from "./settings";

/**
 * 行の頭の字下げを、選んだ幅にそろえる。
 * @param listed YAML のように、`- ` で項目を並べるファイルか。`- ` の後ろに続く項目は、字下げではなく `- ` の幅に合わせて並ぶので、2文字ずらした所を覚えておく
 */
function reindent(source: string, unit: string, listed: boolean): string {
  /** 外側から順に、元の字下げの文字数と、そろえたあとの字下げ。一番外の0文字は、消えない */
  let levels = [{ from: 0, to: "" }];
  return source
    .split("\n")
    .map((line) => {
      const text = line.trimStart();
      if (!text) return line;
      const from = line.length - text.length;
      levels = levels.filter((level) => level.from <= from);
      const outer = levels.at(-1)!;
      const to = outer.from === from ? outer.to : outer.to + unit;
      if (outer.from !== from) levels.push({ from, to });
      if (listed && text.startsWith("- "))
        levels.push({ from: from + 2, to: `${to}  ` });
      return to + text;
    })
    .join("\n");
}

/** ファイルの字下げを、見る人が選んだ幅にそろえる。Markdown と、エラーの波線が付くファイルは変えない */
export function reindentFile(
  file: {
    source: string;
    language: Language;
    problems?: readonly Problem[] | undefined;
  },
  indent: Settings["indent"],
): string {
  const { source, language, problems } = file;
  if (indent === "auto" || language === "markdown" || problems) return source;
  const unit = indent === "tab" ? "\t" : " ".repeat(indent);
  return reindent(source, unit, language === "yaml");
}
