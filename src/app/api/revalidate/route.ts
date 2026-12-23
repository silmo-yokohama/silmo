// 仕様: API-revalidate, API-common
// 設計: ARC-api
import { revalidateTag } from "next/cache";

import { CONTACT_API, CONTENT_APIS } from "@/data/microcms";
import { changedApi, isSignedByMicrocms } from "@/domain/webhook";

const reply = (status: number, message: string) =>
  Response.json({ message }, { status });

/** microCMS が、中身の変わったことを知らせてくる口 */
export async function POST(request: Request): Promise<Response> {
  const secret = process.env["MICROCMS_WEBHOOK_SECRET"];
  if (!secret) {
    console.error("MICROCMS_WEBHOOK_SECRET がないので、更新の知らせを断った");
    return reply(500, "サイトの設定が足りません");
  }

  const body = Buffer.from(await request.arrayBuffer());
  const signature = request.headers.get("x-microcms-signature");
  if (!isSignedByMicrocms(body, signature, secret)) {
    return reply(401, "署名が合いません");
  }

  const api = changedApi(body, [...CONTENT_APIS, CONTACT_API]);
  if (api === CONTACT_API) {
    return reply(200, "問い合わせはサイトに出さないので、そのままにしました");
  }
  if (!api) return reply(400, "知らないAPIの名前です");

  // 控えはすぐに捨てず、「古い」と印を付けるだけにする。捨てると、読み直しに失敗したときに出せるものがなくなるため
  revalidateTag(api, "max");
  return reply(200, `${api}の表示を新しくしました`);
}
