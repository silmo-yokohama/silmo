// 仕様: SCR-learning
import type { LearningItem } from '@/domain/profile';

export function LearningList({ items }: { items: LearningItem[] }) {
  return (
    <>
      <h1>learning</h1>
      <p>学んだことの記録。新しい順に並べています。</p>
      <ol className="learning-list">
        {items.map((item) => (
          <li key={`${item.date}-${item.topic}`}>
            <p className="entry-meta">
              <time dateTime={item.date}>{item.date}</time> / {item.kind}
            </p>
            <h2>{item.topic}</h2>
            {item.note && <p>{item.note}</p>}
            {item.link && (
              <p>
                <a href={item.link} target="_blank" rel="noopener noreferrer">
                  リンクを開く
                </a>
              </p>
            )}
          </li>
        ))}
      </ol>
    </>
  );
}
