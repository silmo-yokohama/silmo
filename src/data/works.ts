// 仕様: SCR-works, SCR-work
// 設計: DAT-careers
import { careerIdOf } from "@/domain/career-ids";
import { sortWorks, type Work } from "@/domain/work";

import {
  choice,
  choices,
  type Content,
  group,
  mustHave,
  period,
  text,
} from "./fields";
import { readList } from "./microcms";

const FIELDS = [
  "start",
  "end",
  "title",
  "client",
  "industry",
  "contract",
  "role",
  "phases",
  "team_size",
  "stack",
  "summary",
  "story",
  "aside",
] as const;

const contentIdOf = (content: Content): string =>
  mustHave("careers")("id", text(content["id"]));

function toWork(content: Content): Work {
  const contentId = contentIdOf(content);
  // 失敗の知らせには、microCMS の画面で探せるように、コンテンツ ID を出す
  const where = `careers/${contentId}`;
  const must = mustHave(where);
  const stack = group(content["stack"]);
  const story = group(content["story"]);
  const technologies = {
    frontend: choices(stack["frontend"]),
    backend: choices(stack["backend"]),
    infra: choices(stack["infra"]),
    tools: choices(stack["tools"]),
  };
  must("stack", Object.values(technologies).flat());
  return {
    id: careerIdOf(contentId),
    title: must("title", text(content["title"])),
    period: period(where, content),
    role: must("role", text(content["role"])),
    summary: must("summary", text(content["summary"])),
    stack: technologies,
    client: text(content["client"]),
    industry: choice(content["industry"]),
    contract: choice(content["contract"]),
    phases: choices(content["phases"]),
    teamSize: text(content["team_size"]),
    story: {
      problem: text(story["problem"]),
      action: text(story["action"]),
      result: text(story["result"]),
    },
    aside: text(content["aside"]),
  };
}

/** 全部の件を画面が使う形にする。ID が重なると、片方の詳細が開けなくなるので、読み込みを失敗にする */
function toWorks(contents: readonly Content[]): Work[] {
  const taken = new Map<string, string>();
  return contents.map((content) => {
    const work = toWork(content);
    const contentId = contentIdOf(content);
    const other = taken.get(work.id);
    if (other !== undefined) {
      throw new Error(
        `careers/${other} と careers/${contentId} が、どちらも ${work.id} になる`,
      );
    }
    taken.set(work.id, contentId);
    return work;
  });
}

/** 業務経歴を、始まりの新しい順に全部読む */
export async function getWorks(): Promise<Work[]> {
  return sortWorks(toWorks(await readList("careers", FIELDS)));
}

/** 業務経歴を1件だけ読む。なければ `undefined` */
export const getWork = async (id: string): Promise<Work | undefined> =>
  (await getWorks()).find((work) => work.id === id);
