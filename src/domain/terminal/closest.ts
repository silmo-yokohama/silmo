// 仕様: SCR-terminal
/** 「もしかして」で出す、打ち間違いの文字数の上限 */
const MAX_TYPOS = 2;

/** 何文字直せば同じになるか（レーベンシュタイン距離） */
function distance(a: string, b: string): number {
  /** `a` の途中までを、`b` の頭から j 文字に直すときの数 */
  let previous = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (const [i, letter] of [...a].entries()) {
    const current = [i + 1];
    for (const [j, other] of [...b].entries()) {
      current.push(
        Math.min(
          previous[j + 1]! + 1,
          current[j]! + 1,
          previous[j]! + Number(letter !== other),
        ),
      );
    }
    previous = current;
  }
  return previous.at(-1)!;
}

/** 打ち間違いにいちばん近い名前。遠すぎるときと、全部の文字が違うときは出さない */
export function closest(
  name: string,
  names: readonly string[],
): string | undefined {
  const [best] = names
    .map((candidate) => ({ candidate, typos: distance(name, candidate) }))
    .filter(
      ({ candidate, typos }) =>
        typos <= MAX_TYPOS && typos < Math.max(name.length, candidate.length),
    )
    .sort((a, b) => a.typos - b.typos);
  return best?.candidate;
}
