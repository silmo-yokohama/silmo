// 仕様: SCR-works
import { getWorks } from "@/data/works";
import { WorkList } from "@/features/works/WorkList";

import { FilePage } from "../FilePage";
import { fileMetadata } from "../page-metadata";

const FILE = "works/README.md";

export const metadata = fileMetadata(
  FILE,
  "これまでの業務経歴を、新しい順に並べています。",
);

export default async function WorksPage() {
  return (
    <FilePage file={FILE} width="list">
      <WorkList works={await getWorks()} />
    </FilePage>
  );
}
