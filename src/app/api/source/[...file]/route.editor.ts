// 設計: ARC-api
import { getSource, listSourceFiles } from '@/app/(editor)/editor/sources';

/** ページと同じように先に作っておき、microCMS が変わったら作り直す */
export const dynamic = 'force-static';

export async function generateStaticParams() {
  return (await listSourceFiles()).map((file) => ({ file: file.split('/') }));
}

/** ファイルのソースを返す。ターミナルの `cat` が、ファイルを開かずに中身を出すときに読む */
export async function GET(_request: Request, { params }: { params: Promise<{ file: string[] }> }) {
  const source = await getSource((await params).file.join('/'));
  const headers = { 'Content-Type': 'text/plain; charset=utf-8', 'X-Robots-Tag': 'noindex' };
  return source === null
    ? new Response('Not Found', { status: 404, headers })
    : new Response(source, { headers });
}
