// 仕様: SCR-notfound
import Link from 'next/link';

import { toHref } from '@/domain/files';

export default function NotFound() {
  return (
    <article className="preview">
      <h1>ファイルが見つかりません</h1>
      <p>名前が変わったか、消えたファイルのようです。左のツリーから開き直せます。</p>
      <p>
        <Link href={toHref('/')} scroll={false}>
          README.md を開く
        </Link>
      </p>
    </article>
  );
}
