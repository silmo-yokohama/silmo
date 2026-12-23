// 仕様: SCR-common, SCR-project
// 設計: ARC-pages
import { getProjects } from "@/data/projects";
import { projectCard } from "@/domain/share";

import { shareImage } from "../../../share-image";

export const dynamic = "force-static";

export const generateStaticParams = async () =>
  (await getProjects()).map(({ id }) => ({ id }));

export async function GET(
  _request: Request,
  { params }: RouteContext<"/projects/[id]/share.png">,
): Promise<Response> {
  const { id } = await params;
  const project = (await getProjects()).find((item) => item.id === id);
  return project
    ? shareImage(projectCard(project))
    : new Response("Not Found", { status: 404 });
}
