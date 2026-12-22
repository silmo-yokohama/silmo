// 仕様: SCR-works
import Link from 'next/link';

import { toHref } from '@/domain/files';
import type { Work } from '@/domain/work';
import { formatPeriod } from '@/domain/year-month';

/** 業務経歴を並べたリンク。一覧と README で使う */
export function WorkItems({ works }: { works: readonly Work[] }) {
  return (
    <ul className="entry-list">
      {works.map((work) => (
        <li key={work.id}>
          <Link href={toHref(`/works/${work.id}`)} scroll={false}>
            <span className="entry-meta">{formatPeriod(work.period)}</span>
            <span className="entry-title">
              {work.title}
              {work.origin === 'sample' && <span className="sample-mark">見本</span>}
            </span>
            <span className="entry-sub">{work.role}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function WorkList({ works }: { works: Work[] }) {
  return (
    <>
      <h1>works</h1>
      <p>業務経歴。新しい順に並べています。</p>
      <WorkItems works={works} />
    </>
  );
}
