// 仕様: SCR-project
import { FILES } from "../../placeholder/files";
import { PlaceholderPage } from "../../placeholder/PlaceholderPage";

export const generateStaticParams = () =>
  FILES.filter(({ path }) => path.startsWith("/projects/")).map(({ path }) => ({
    id: path.slice("/projects/".length),
  }));

export default async function ProjectPage({
  params,
}: PageProps<"/projects/[id]">) {
  return <PlaceholderPage path={`/projects/${(await params).id}`} />;
}
