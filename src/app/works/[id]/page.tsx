// 仕様: SCR-work
import type { Metadata } from "next";

import { getWorks } from "@/data/works";
import { toPath } from "@/domain/files";
import { WorkPreview } from "@/features/works/WorkPreview";

import { FilePage } from "../../FilePage";
import { MissingFile } from "../../MissingFile";
import { MISSING_METADATA, pageMetadata } from "../../page-metadata";

type Props = PageProps<"/works/[id]">;

export const generateStaticParams = async () =>
  (await getWorks()).map(({ id }) => ({ id }));

async function findWork({ params }: Props) {
  const { id } = await params;
  return (await getWorks()).find((work) => work.id === id);
}

const fileOf = ({ id }: { id: string }) => `works/${id}.md`;

export async function generateMetadata(props: Props): Promise<Metadata> {
  const work = await findWork(props);
  if (!work) return MISSING_METADATA;
  return pageMetadata({
    title: work.title,
    path: toPath(fileOf(work)),
    description: work.summary,
  });
}

export default async function WorkPage(props: Props) {
  const work = await findWork(props);
  if (!work) return <MissingFile />;
  return (
    <FilePage file={fileOf(work)}>
      <WorkPreview work={work} />
    </FilePage>
  );
}
