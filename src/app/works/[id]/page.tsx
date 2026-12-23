// 仕様: SCR-work
import { FILES } from "../../placeholder/files";
import { PlaceholderPage } from "../../placeholder/PlaceholderPage";

export const generateStaticParams = () =>
  FILES.filter(({ path }) => path.startsWith("/works/")).map(({ path }) => ({
    id: path.slice("/works/".length),
  }));

export default async function WorkPage({ params }: PageProps<"/works/[id]">) {
  return <PlaceholderPage path={`/works/${(await params).id}`} />;
}
