// 仕様: SCR-terminal, SCR-learning, SCR-play, SCR-settings
import { describe, expect, test } from "vitest";

import {
  choiceOf,
  completionOf,
  isChosenByEnter,
  nextIndex,
} from "./completion";
import { DATA, WITHOUT_LEARNING } from "./fixture";
import { COMMANDS } from "./lines";

const inside = { place: "container", up: true } as const;
const host = { place: "host", up: true } as const;
const claude = { place: "claude", up: true } as const;

const complete = (draft: string, shell: Parameters<typeof completionOf>[2]) =>
  completionOf(draft, DATA, shell);
const names = (
  draft: string,
  shell: Parameters<typeof completionOf>[2] = inside,
) => complete(draft, shell)?.items.map(({ name }) => name);

describe("何も打っていないとき", () => {
  test.each([
    [
      "コンテナの中",
      inside,
      ["help", "whoami", "works", "projects", "skills", "contact", "???"],
    ],
    [
      "コンテナの外（動いているとき）",
      host,
      ["docker compose exec silmo sh", "docker ps", "docker compose down"],
    ],
    [
      "コンテナの外（止めたとき）",
      { place: "host", up: false },
      ["docker compose up -d", "docker ps"],
    ],
  ] as const)("%sで並べるもの", (_, shell, expected) => {
    expect(names("", shell)).toEqual(expected);
    expect(names("  ", shell)).toEqual(expected);
    expect(complete("", shell)).toMatchObject({ title: "コマンド", word: "" });
  });

  test("名前に説明を添える", () => {
    expect(complete("", inside)?.items.slice(1, 3)).toEqual([
      { name: "whoami", note: "自己紹介を開く", line: "whoami" },
      { name: "works", note: "業務経歴の一覧", line: "works" },
    ]);
  });
});

describe("コマンドを打っている間", () => {
  test("前方一致で並べる。大文字と小文字は分けない", () => {
    expect(names("c")).toEqual(["contact", "code", "cat", "clear"]);
    expect(names("C")).toEqual(["contact", "code", "cat", "clear"]);
    expect(names(" wh")).toEqual(["whoami"]);
    expect(names("docker compose d", host)).toEqual(["docker compose down"]);
    expect(names("h", host)).toEqual(["history"]);
  });

  test("打ち終わったものと同じものは出さず、1つもなければ一覧ごと出さない", () => {
    expect(names("history")).toBeUndefined();
    expect(names("zzz")).toBeUndefined();
    expect(names("zzz ")).toBeUndefined();
    // 後ろに空白を打つと、続きの候補になる
    expect(names("works")).toBeUndefined();
    expect(names("works ")).toEqual(["ec-renewal", "old-tool"]);
  });

  test("後ろに続きが要るものは、空白まで入れて、動かさない印を付ける", () => {
    expect(complete("co", inside)?.items).toEqual([
      { name: "contact", note: "お問い合わせを開く", line: "contact" },
      {
        name: "code",
        note: "ファイルをタブで開く",
        line: "code ",
        unfinished: true,
      },
    ]);
    expect(names("git")).toEqual(["git log", "git branch", "git checkout"]);
    expect(complete("git c", inside)?.items).toMatchObject([
      { line: "git checkout ", unfinished: true },
    ]);
  });
});

describe("コマンドの後ろを打っている間", () => {
  test.each([
    ["works e", "業務経歴", "ec-renewal", "ECの刷新", "works ec-renewal"],
    ["projects ", "個人開発", "app", "アプリ", "projects app"],
    ["code read", "ファイル", "README.md", "自己紹介", "code README.md"],
    ["cat READ", "ファイル", "README.md", "自己紹介", "cat README.md"],
    ["git checkout f", "ブランチ", "feat/a", "", "git checkout feat/a"],
    ["git  checkout  f", "ブランチ", "feat/a", "", "git checkout feat/a"],
    [
      "git checkout bugfix/u",
      "ブランチ",
      "bugfix/undefined",
      "",
      "git checkout bugfix/undefined",
    ],
  ])("「%s」では、続きだけを補う", (draft, title, name, note, line) => {
    const completion = complete(draft, inside);
    expect(completion?.title).toBe(title);
    expect(completion?.items[0]).toEqual({ name, note, line });
  });

  test("太くする言葉は、打っている続きだけにする", () => {
    expect(complete("works e", inside)?.word).toBe("e");
    expect(complete("git l", inside)?.word).toBe("git l");
  });

  test("設定のファイルも、ほかのファイルと同じように出す", () => {
    expect(names("code set")).toEqual(["settings.json"]);
  });
});

test("学習の記録が1件もなければ、コマンドの候補にもファイルの候補にも出さない", () => {
  for (const [draft, name] of [
    ["lea", "learning"],
    ["code docs/l", "docs/learning.md"],
    ["cat docs/l", "docs/learning.md"],
  ] as const) {
    expect(names(draft)).toEqual([name]);
    expect(completionOf(draft, WITHOUT_LEARNING, inside)).toBeNull();
  }
});

test("最大8件まで並べ、残りは数だけを持つ", () => {
  const works = Array.from({ length: 10 }, (_, i) => ({
    ...DATA.works[0]!,
    id: `work-${i}`,
  }));
  const all = completionOf("works ", { ...DATA, works }, inside);
  expect(all?.items).toHaveLength(8);
  expect(all?.rest).toBe(2);
  const one = completionOf("works work-9", { ...DATA, works }, inside);
  expect(one).toBeNull();
  expect(complete("works ", inside)?.rest).toBe(0);
});

test("claude の入力欄では、送る文の例2つと /exit を並べる。シェルのコマンドは出さない", () => {
  expect(names("", claude)).toHaveLength(3);
  expect(names("", claude)?.at(-1)).toBe("/exit");
  expect(names("/e", claude)).toEqual(["/exit"]);
  expect(names("proj", claude)).toBeUndefined();
  expect(names("works ", claude)).toBeUndefined();
});

test("普段打つコマンドへの返し、隠しコマンド、.nda、contact と同じ mail は出さない", () => {
  for (const draft of ["npm", "vim", "git st", "pyth", "clau", "sudo"]) {
    expect(names(draft)).toBeUndefined();
  }
  for (const draft of ["una", "upt", "cat /e", "mai", "cat .n"]) {
    expect(names(draft)).toBeUndefined();
  }
});

test("候補に添える説明は1文にする。一覧の1行に収めるため", () => {
  for (const { note, summary } of COMMANDS) {
    expect(note ?? summary).not.toContain("。");
  }
});

describe("候補を選んだとき", () => {
  const item = (draft: string, name: string) =>
    complete(draft, inside)!.items.find((found) => found.name === name)!;

  test("そのまま動くものは動かす。Enter では、打つ行に入れた文字を動かす", () => {
    const whoami = item("", "whoami");
    expect(choiceOf(whoami, "vim")).toEqual({ type: "run", line: "whoami" });
    expect(isChosenByEnter(whoami)).toBe(false);
    const work = item("works ", "ec-renewal");
    expect(choiceOf(work, "vim").line).toBe("works ec-renewal");
    expect(isChosenByEnter(work)).toBe(false);
  });

  test.each(["code", "cat", "git checkout"])(
    "続きが要る %s は、押しても Enter でも、動かさずに打つ行へ入れる",
    (name) => {
      const found = item(name.slice(0, -1), name);
      expect(choiceOf(found, "vim")).toEqual({
        type: "insert",
        line: `${name} `,
      });
      expect(isChosenByEnter(found)).toBe(true);
      // 入れたあとは、続きの候補が出る
      expect(names(`${name} `)).toBeDefined();
    },
  );

  test("??? は、押しても Enter でも、渡したジョークのコマンドを動かす", () => {
    const joke = item("", "???");
    expect(choiceOf(joke, "vim")).toEqual({ type: "run", line: "vim" });
    expect(isChosenByEnter(joke)).toBe(true);
  });
});

test("Tab と矢印は先頭から選び始め、端まで行ったら反対の端へ回る", () => {
  expect(nextIndex(3, undefined, 1)).toBe(0);
  expect(nextIndex(3, 0, 1)).toBe(1);
  expect(nextIndex(3, 2, 1)).toBe(0);
  expect(nextIndex(3, 0, -1)).toBe(2);
});
