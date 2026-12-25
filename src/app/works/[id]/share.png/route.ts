// 仕様: SCR-common, SCR-work
// 設計: ARC-pages
import { getWork, getWorks } from "@/data/works";
import { workCard } from "@/domain/share";

import { shareImage } from "../../../share-image";

export const dynamic = "force-static";

export const generateStaticParams = async () =>
  (await getWorks()).map(({ id }) => ({ id }));

export async function GET(
  _request: Request,
  { params }: RouteContext<"/works/[id]/share.png">,
): Promise<Response> {
  const work = await getWork((await params).id);
  return work
    ? shareImage(workCard(work))
    : new Response("Not Found", { status: 404 });
}
