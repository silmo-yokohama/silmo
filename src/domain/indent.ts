// 仕様: SCR-settings
import type { Settings } from './settings';

/**
 * 行の頭の字下げを、選んだ幅にそろえる。
 * YAML の `- ` の後ろに続く項目は、字下げではなく `- ` の幅に合わせて並ぶので、2文字ずらした所を覚えておく
 */
export function reindent(source: string, indent: Settings['indent']): string {
  if (indent === 'auto') return source;
  const unit = indent === 'tab' ? '\t' : ' '.repeat(indent);
  /** 外側から順に、元の字下げの文字数と、そろえたあとの字下げ */
  let levels = [{ from: 0, to: '' }];
  return source
    .split('\n')
    .map((line) => {
      const text = line.trimStart();
      if (!text) return line;
      const from = line.length - text.length;
      levels = levels.filter((level) => level.from <= from);
      const outer = levels[levels.length - 1];
      const to = outer.from === from ? outer.to : outer.to + unit;
      if (outer.from !== from) levels.push({ from, to });
      if (text.startsWith('- ')) levels.push({ from: from + 2, to: `${to}  ` });
      return to + text;
    })
    .join('\n');
}
