'use client';
// 仕様: SCR-common
import { useEffect } from 'react';

/** 読み込みに失敗したとき。枠は残るので、ツリーからほかのファイルも開ける */
export default function ErrorView({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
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
