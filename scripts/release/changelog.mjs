// 仕様: docs/development/workflow.md#版とリリースノート
// 設計: DAT-changelog
// サイトの更新履歴に足した1件の番号が、これから出る版と同じかを見る

/**
 * 番号がおかしければ、直し方を返す。更新履歴を変えていないときと、前の件を直しただけのときは undefined
 * @param {{ version: string }[]} before 最後に出した版の更新履歴。新しい順
 * @param {{ version: string }[]} after 今の更新履歴。新しい順
 * @param {string} version これから出る版
 */
export function changelogProblem(before, after, version) {
  const added = after.length - before.length;
  if (added <= 0) return undefined;
  if (added > 1)
    return `更新履歴が${added}件増えている。1つの版に足すのは1件だけ。${version} の1件にまとめる。前の版をまだ公開している途中なら、終わってからやり直す`;
  if (after[0]?.version !== version)
    return `更新履歴のいちばん上の番号が ${after[0]?.version} になっている。${version} に直す`;
  return undefined;
}
