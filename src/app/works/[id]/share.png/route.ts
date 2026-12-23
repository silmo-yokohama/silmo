// 仕様: SCR-common, SCR-work
// 設計: ARC-pages
import { getWorks } from "@/data/works";
import { workCard } from "@/domain/share";

import { shareImage } from "../../../share-image";

export const dynamic = "force-static";

export const generateStaticParams = async () =>
  (await getWorks()).map(({ id }) => ({ id }));

export async function GET(
  _request: Request,
  { params }: RouteContext<"/works/[id]/share.png">,
): Promise<Response> {
  const { id } = await params;
  const work = (await getWorks()).find((item) => item.id === id);
  return work
    ? shareImage(workCard(work))
    : new Response("Not Found", { status: 404 });
}
