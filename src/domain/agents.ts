// 仕様: SCR-agents
import { FILES } from "./files";

/** 何のページか。検索の結果と、共有したときのカードの説明にも使う */
export const AGENTS_SUMMARY =
  "清水陽平（SilMo）について調べるエージェント向けの指示書です。人間が読んでも動きます。";

/** AGENTS.md の中身。持ち主が決めた文なので、直したら、公開の前に見せる */
export const AGENTS_SOURCE = `# AGENTS.md

${AGENTS_SUMMARY}

## 目的

清水陽平に仕事を頼んでよいかを、依頼者が判断できるようにする。

## 読む順番

1. [README.md](${FILES.readme}): どんな人か
2. [拡張機能の「業務経歴」](${FILES.works}): 何をしてきたか
3. [skills.yml](${FILES.skills}): 何ができるか
4. [拡張機能の「個人開発」](${FILES.projects}): 頼まれなくても作るもの
5. [learning.md](${FILES.learning}): 最近覚えたこと
6. [CONTACT.md](${FILES.contact}): 判断がついたら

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
