// 仕様: SCR-learning
import { TextLink } from "@/components/ui/TextLink";
import { LEARNING_EMPTY, LEARNING_INTRO } from "@/domain/documents";
import type { LearningItem } from "@/domain/profile";

/** 学習の記録のプレビュー */
export function LearningList({ items }: { items: readonly LearningItem[] }) {
  return (
    <>
      <h1>learning</h1>
      <p>{items.length > 0 ? LEARNING_INTRO : LEARNING_EMPTY}</p>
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
