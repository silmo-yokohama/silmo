// 仕様: SCR-works
import { getWork } from "@/data/works";
import { FILES } from "@/domain/files";

import { EntryListPage } from "../EntryListPage";
import { fileMetadata } from "../page-metadata";
import { WorkFile } from "../WorkFile";

export const metadata = fileMetadata(
  FILES.works,
  "これまでの業務経歴を、新しい順に並べています。",
);

async function detail(id: string) {
  const work = await getWork(id);
  return work && <WorkFile work={work} eager={false} />;
}

export default function WorksPage() {
  return <EntryListPage folder="works" detail={detail} />;
}
