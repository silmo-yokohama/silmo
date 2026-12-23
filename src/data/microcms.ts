// 仕様: OVW-promises
// 設計: ARC-services, ARC-pages, DAT-careers, DAT-sandboxes, DAT-profile, DAT-contacts
import { createClient, type MicroCMSQueries } from "microcms-js-sdk";

import type { Content } from "./fields";
import { SAMPLES } from "./samples";

/** サイトが読む API。更新の知らせで「古い」と印を付けるときの、控えの名前（タグ）にも使う */
export const CONTENT_APIS = ["careers", "sandboxes", "profile"] as const;
export type ContentApi = (typeof CONTENT_APIS)[number];

/** 問い合わせを残す API。サイトに出さないので、変わっても表示を新しくしない */
export const CONTACT_API = "contacts";

/** 更新の知らせが届かなくても、読み直すまでの秒数 */
const REVALIDATE_SECONDS = 60 * 60;

/** 一度に読める件数の上限。microCMS の決まりで、これより増やせない */
const LIST_LIMIT = 100;

/** 架空の見本を読むか。鍵がないだけでは見本にせず、頼まれたときだけにする */
function usesSamples(): boolean {
  if (process.env["USE_SAMPLE_CONTENT"] !== "1") return false;
  // 間違えて置いても、公開したサイトに架空の経歴を出さない
  if (process.env["VERCEL"]) {
    throw new Error("Vercel では USE_SAMPLE_CONTENT を使えません");
  }
  return true;
}

function connect() {
  const serviceDomain = process.env["MICROCMS_SERVICE_DOMAIN"];
  const apiKey = process.env["MICROCMS_API_KEY"];
  if (!serviceDomain || !apiKey) {
    throw new Error(
      "microCMS の環境変数がありません。鍵なしで動かすときは USE_SAMPLE_CONTENT=1 を付けます",
    );
  }
  return createClient({ serviceDomain, apiKey });
}

/** 読んだ中身をサーバーに控えておく。microCMS が落ちている間は、この控えを出し続ける */
const cached = (api: ContentApi) => ({
  next: { tags: [api], revalidate: REVALIDATE_SECONDS },
});

/**
 * 一覧の API を読む。読めないときは投げる。空の一覧を返すと、中身の消えたページが控えに残るため
 * @param fields 読む項目。ここに書かない項目は、サイトのサーバーにも届かない
 */
export async function readList(
  api: "careers" | "sandboxes",
  fields: readonly string[],
  queries: MicroCMSQueries = {},
): Promise<readonly Content[]> {
  if (usesSamples()) return SAMPLES[api];
  const { contents, totalCount } = await connect().getList<Content>({
    endpoint: api,
    queries: { ...queries, fields: ["id", ...fields], limit: LIST_LIMIT },
    customRequestInit: cached(api),
  });
  if (totalCount > contents.length) {
    throw new Error(
      `microCMS の ${api} が${LIST_LIMIT}件を超えました。分けて読む形に直してください`,
    );
  }
  return contents;
}

/** 問い合わせの API に1件作る。作れなければ投げる。中身を読む口は作らない */
export async function createContactContent(content: Content): Promise<void> {
  await connect().create({ endpoint: CONTACT_API, content });
}

/** 1つだけのデータの API を読む。読めないときは投げる */
export async function readObject(
  api: "profile",
  fields: readonly string[],
): Promise<Content> {
  if (usesSamples()) return SAMPLES[api];
  return connect().getObject<Content>({
    endpoint: api,
    queries: { fields: [...fields] },
    customRequestInit: cached(api),
  });
}
