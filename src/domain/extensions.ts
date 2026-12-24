// 仕様: SCR-extensions
// 設計: ARC-layers
import { formatLength } from "./experience";
import { type EyecatchIcon, projectIcon, workIcon } from "./eyecatch";
import {
  type EntryFolder,
  entryFolderOf,
  projectFile,
  toEntry,
  toPath,
  workFile,
} from "./files";
import { type Project, STATUS_LABELS } from "./project";
import { matchesQuery } from "./search";
import { stackNames, type Work, workPublisher } from "./work";
import type { Period, YearMonth } from "./year-month";

/** 拡張機能の一覧の1件。全部のページでブラウザに送るので、一覧に出すものと、絞り込みに使う言葉だけを持つ */
export type Extension = {
  group: EntryFolder;
  id: string;
  file: string;
  path: string;
  icon: EyecatchIcon;
  title: string;
  summary: string;
  /** 出し手。社名か業種か、持ち主のハンドル */
  publisher: string | undefined;
  /** 期間の長さか、動いていない個人開発の状態 */
  length: string;
  /** 長さの前に、時計の印を付けるか */
  clock: boolean;
  years: string;
  /** 絞り込みで探す言葉 */
  words: string[];
};

/**
 * `2020 → 2023` の形の年。始まりと終わりが同じ年なら1つだけにする
 * @param ongoing 終わりの月がないとき、続いているものとして「現在」と出すか
 */
function formatYearRange({ start, end }: Period, ongoing: boolean): string {
  const first = start.slice(0, 4);
  const last = end?.slice(0, 4) ?? (ongoing ? "現在" : first);
  return first === last ? first : `${first} → ${last}`;
}

const present = (words: readonly (string | undefined)[]): string[] =>
  words.filter((word) => word !== undefined);

/**
 * 業務経歴と個人開発を、一覧の形にする。並びは渡した順のまま
 * @param site.handle 持ち主のハンドル
 * @param site.now 今月
 */
export function toExtensions(
  works: readonly Work[],
  projects: readonly Project[],
  { handle, now }: { handle: string; now: YearMonth },
): Extension[] {
  return [
    ...works.map((work) => {
      const length = formatLength(work.period, now);
      return {
        group: "works" as const,
        id: work.id,
        file: workFile(work.id),
        path: toPath(workFile(work.id)),
        icon: workIcon(work.id),
        title: work.title,
        summary: work.summary,
        publisher: workPublisher(work),
        length,
        clock: length !== "",
        years: formatYearRange(work.period, true),
        words: present([
          work.title,
          work.client,
          work.industry,
          ...stackNames(work),
        ]),
      };
    }),
    ...projects.map((project) => {
      const active = project.status === "active";
      return {
        group: "projects" as const,
        id: project.id,
        file: projectFile(project.id),
        path: toPath(projectFile(project.id)),
        icon: projectIcon(project.id),
        title: project.name,
        summary: project.summary,
        publisher: handle,
        length: active
          ? formatLength(project.period, now)
          : STATUS_LABELS[project.status],
        clock: false,
        years: formatYearRange(project.period, active),
        words: [project.name, ...project.stack],
      };
    }),
  ];
}

/** 一覧の住所で、PC の本文に出す1件。並びの先頭にする。1件もないか、一覧の住所でなければ `undefined` */
export const firstOf = (
  extensions: readonly Extension[],
  file: string,
): Extension | undefined =>
  toEntry(file)
    ? undefined
    : extensions.find(({ group }) => group === entryFolderOf(file));

/** 打った言葉に当てはまるものだけを残す */
export const filterExtensions = (
  extensions: readonly Extension[],
  query: string,
): Extension[] => extensions.filter(({ words }) => matchesQuery(query, words));
