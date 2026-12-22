// 仕様: OVW-quality
import { listSiteUrls } from '../site-urls';

export const dynamic = 'force-static';

/** 最後に変わった日は持っていないので書かない。書くなら、本当の日付でなければ検索エンジンに無視される */
export async function GET() {
  const urls = (await listSiteUrls()).map(
    (url) => `  <url><loc>${url.replaceAll('&', '&amp;')}</loc></url>`,
  );
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
  ];
  return new Response(`${lines.join('\n')}\n`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
