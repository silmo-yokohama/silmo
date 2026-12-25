// 仕様: SCR-learning
import { TextLink } from "@/components/ui/TextLink";
import { LEARNING_INTRO } from "@/domain/documents";
import type { LearningItem } from "@/domain/profile";

/** 学習の記録のプレビュー。1件もなければページごと出さないので、空のときの形はない */
export function LearningList({ items }: { items: readonly LearningItem[] }) {
  return (
    <>
      <h1>learning</h1>
      <p>{LEARNING_INTRO}</p>
      {items.map(({ date, topic, kind, note, link }, index) => (
        // 同じ日に同じ題を足せるので、並びの番号で分ける。並べ替えはしない
        <section key={index}>
          <h2>{topic}</h2>
          <p className="learning-meta">
            {date} / {kind}
          </p>
          {note && <p>{note}</p>}
          {link && (
            <p>
              <TextLink href={link}>リンクを開く</TextLink>
            </p>
          )}
        </section>
      ))}
    </>
  );
}
