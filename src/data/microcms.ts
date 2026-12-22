// 設計: ARC-services
import { createClient, type MicroCMSQueries } from 'microcms-js-sdk';

/** 更新の知らせが届かなかったときに、古い中身を捨てるまでの秒数 */
const REVALIDATE_SECONDS = 3600;

/** 1つの API から一度に読む件数の上限（microCMS の決まりで100まで） */
const LIMIT = 100;

/** microCMS の鍵があるか。鍵のない手元や検査の環境では、見本だけを出す */
export function hasMicrocms(): boolean {
  return Boolean(process.env.MICROCMS_SERVICE_DOMAIN && process.env.MICROCMS_API_KEY);
}

/** microCMS につなぐ道具。読むときも書くときも、つなぎ先と鍵の渡し方をここだけに置く */
export const microcmsClient = () =>
  createClient({
    serviceDomain: process.env.MICROCMS_SERVICE_DOMAIN ?? '',
    apiKey: process.env.MICROCMS_API_KEY ?? '',
  });

/**
 * 一覧を読む。サーバーに控え、API の名前のタグで捨てられるようにする。
 * 読めないときは投げる。空の一覧を返すと、中身の消えたページが控えに残るため
 */
export async function fetchList<T>(endpoint: string, queries: MicroCMSQueries = {}): Promise<T[]> {
  const { contents, totalCount } = await microcmsClient().getList<T>({
    endpoint,
    queries: { limit: LIMIT, ...queries },
    customRequestInit: { next: { tags: [endpoint], revalidate: REVALIDATE_SECONDS } },
  });
  if (totalCount > contents.length) {
    console.warn(`microCMS の ${endpoint} が ${LIMIT} 件を超えたので、残りを読んでいません`);
  }
  return contents;
}
