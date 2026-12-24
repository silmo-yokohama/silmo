// 仕様: SCR-works
import { getWorks } from "@/data/works";
import { FILES } from "@/domain/files";

import { EntryListPage } from "../EntryListPage";
import { fileMetadata } from "../page-metadata";
import { WorkFile } from "../WorkFile";

export const metadata = fileMetadata(
  FILES.works,
  "これまでの業務経歴を、新しい順に並べています。",
);

export default async function WorksPage() {
  const [first] = await getWorks();
  return (
    <EntryListPage folder="works">
      {first && <WorkFile work={first} eager={false} />}
    </EntryListPage>
  );
}
