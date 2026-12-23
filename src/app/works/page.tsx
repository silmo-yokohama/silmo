// 仕様: SCR-works
import { getWorks } from "@/data/works";
import { FILES } from "@/domain/files";
import { WorkList } from "@/features/works/WorkList";

import { FilePage } from "../FilePage";
import { fileMetadata } from "../page-metadata";

export const metadata = fileMetadata(
  FILES.works,
  "これまでの業務経歴を、新しい順に並べています。",
);

export default async function WorksPage() {
  return (
    <FilePage file={FILES.works} width="list">
      <WorkList works={await getWorks()} />
    </FilePage>
  );
}
