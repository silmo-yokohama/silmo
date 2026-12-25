// 仕様: SCR-projects, SCR-project
// 設計: DAT-sandboxes
import { type Project, PROJECT_STATUSES } from "@/domain/project";

import {
  choice,
  choices,
  type Content,
  group,
  mustHave,
  oneOf,
  period,
  text,
  webUrl,
} from "./fields";
import { readList } from "./microcms";

const FIELDS = [
  "name",
  "status",
  "start",
  "end",
  "summary",
  "stack",
  "links",
  "why",
  "purpose",
] as const;

function toProject(content: Content): Project {
  const id = mustHave("sandboxes")("id", text(content["id"]));
  const where = `sandboxes/${id}`;
  const must = mustHave(where);
  const links = group(content["links"]);
  return {
    id,
    name: must("name", text(content["name"])),
    status: must("status", oneOf(PROJECT_STATUSES, choice(content["status"]))),
    period: period(where, content),
    summary: must("summary", text(content["summary"])),
    stack: must("stack", choices(content["stack"])),
    purpose: must("purpose", choice(content["purpose"])),
    links: { repo: webUrl(links["repo"]), site: webUrl(links["site"]) },
    why: text(content["why"]),
  };
}

/** 個人開発を、microCMS で新しく公開した順に全部読む */
export async function getProjects(): Promise<Project[]> {
  const contents = await readList("sandboxes", FIELDS, {
    orders: "-publishedAt",
  });
  return contents.map(toProject);
}

/** 個人開発を1件だけ読む。なければ `undefined` */
export const getProject = async (id: string): Promise<Project | undefined> =>
  (await getProjects()).find((project) => project.id === id);
