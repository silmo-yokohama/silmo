// 仕様: SCR-work
import type { Metadata } from "next";

import { getWorks } from "@/data/works";
import { toPath, workFile } from "@/domain/files";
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

export async function generateMetadata(props: Props): Promise<Metadata> {
  const work = await findWork(props);
  if (!work) return MISSING_METADATA;
  const path = toPath(workFile(work.id));
  return pageMetadata({
    title: work.title,
    path,
    description: work.summary,
    image: {
      url: `${path}/share.png`,
      alt: "コードエディタ風の画面に、業務経歴の題、期間、役割、使った技術が出ている",
    },
  });
}

export default async function WorkPage(props: Props) {
  const work = await findWork(props);
  if (!work) return <MissingFile />;
  return (
    <FilePage file={workFile(work.id)} width="entry">
      <WorkPreview work={work} />
    </FilePage>
  );
}
