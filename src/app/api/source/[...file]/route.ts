// 仕様: SCR-terminal
// 設計: ARC-api, ARC-pages
import { PLAIN_TEXT } from "@/app/plain-text";
import { getSource } from "@/app/sources";

/** 組み立てでは作らず、最初に呼ばれたときに作って控える。microCMS の中身が変わると、ページと一緒に作り直す */
export const dynamic = "force-static";

export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/source/[...file]">,
): Promise<Response> {
  const source = await getSource((await params).file.join("/"));
  const headers = {
    ...PLAIN_TEXT,
    // 同じ中身のページがあるので、検索にはそちらだけを出す
    "X-Robots-Tag": "noindex",
  };
  return source === undefined
    ? new Response("Not Found", { status: 404, headers })
    : new Response(source, { headers });
}
