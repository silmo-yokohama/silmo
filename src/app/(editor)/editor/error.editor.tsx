'use client';
// 仕様: SCR-common
import { useEffect } from 'react';

import { useReportFailure } from '@/features/layout/editor-context';

/** 読み込みに失敗したとき。枠は残るので、ツリーからほかのファイルも開ける */
export default function ErrorView({ error, retry }: { error: unknown; retry: () => void }) {
  const report = useReportFailure();
  useEffect(() => {
    console.error(error);
    report(retry);
    // 失敗1回につき1度だけ伝える。伝え方が変わっただけでは、伝え直さない
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error]);

  return (
    <article className="preview">
      <h1>読み込めませんでした</h1>
      <p>通信か、データの置き場所で問題が起きています。</p>
      <p>
        <button type="button" className="retry-button" onClick={() => retry()}>
          もう一度試す
        </button>
      </p>
    </article>
  );
}
