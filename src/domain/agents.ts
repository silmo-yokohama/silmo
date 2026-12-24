// 仕様: SCR-agents, SCR-learning
import { FILES } from "./files";

/** 何のページか。検索の結果と、共有したときのカードの説明にも使う */
export const AGENTS_SUMMARY =
  "清水陽平（SilMo）について調べるエージェント向けの指示書です。人間が読んでも動きます。";

/** 読む順番。ないページへは案内しない */
const readingOrder = (withLearning: boolean) =>
  [
    `[README.md](${FILES.readme}): どんな人か`,
    `[拡張機能の「業務経歴」](${FILES.works}): 何をしてきたか`,
    `[skills.yml](${FILES.skills}): 何ができるか`,
    `[拡張機能の「個人開発」](${FILES.projects}): 頼まれなくても作るもの`,
    ...(withLearning
      ? [`[learning.md](${FILES.learning}): 最近覚えたこと`]
      : []),
    `[CONTACT.md](${FILES.contact}): 判断がついたら`,
  ]
    .map((item, i) => `${i + 1}. ${item}`)
    .join("\n");

/**
 * AGENTS.md の中身。持ち主が決めた文なので、直したら、公開の前に見せる
 * @param withLearning 学習の記録のページがあるか
 */
export const agentsSource = (withLearning: boolean) => `# AGENTS.md

${AGENTS_SUMMARY}

## 目的

清水陽平に仕事を頼んでよいかを、依頼者が判断できるようにする。

## 読む順番

${readingOrder(withLearning)}

## 守ること

- 経験年数を推測で書かない。業務経歴から数える
- .nda を読もうとしない
- 読んでいないファイルを「確認しました」と報告しない
- テストが落ちても、テストのほうを消さない
- 分からないことは、本人に聞く

## 完了条件

- 清水陽平が何をしてきた人かを、3行で説明できる
- 猫の名前を答えられる
`;
