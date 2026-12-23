// 仕様: SCR-readme, SCR-skills, SCR-learning, SCR-terminal
// 設計: DAT-profile, ARC-guards
import { afterEach, expect, test, vi } from "vitest";

import type { Content } from "./fields";
import { readObject } from "./microcms";
import { getProfile } from "./profile";

vi.mock(import("./microcms"), async (original) => ({
  ...(await original()),
  readObject: vi.fn<typeof readObject>(),
}));

afterEach(() => {
  vi.useRealTimers();
});

const PROFILE: Content = {
  handle: "handle",
  title: "エンジニア",
  bio: "紹介",
  aside: "一言",
  hobbies: [{ name: "ゲーム", icon: "hobbies/game.png", note: "少しだけ" }],
  full_name: "見本 太郎",
  location: "横浜",
  links: [{ label: "GitHub", url: "https://example.com/" }],
  freelance_since: 2020,
  motd: [{ text: "ひとこと" }],
  skills: [{ name: "Go", category: ["backend"], level: 2, comment: "" }],
  learning: [
    {
      date: "2026-02-01T00:00:00.000Z",
      topic: "新しい本",
      kind: "本",
      link: "javascript:alert(1)",
    },
  ],
};
const read = async (change: Content = {}) => {
  vi.mocked(readObject).mockResolvedValue({ ...PROFILE, ...change });
  return getProfile();
};

test("microCMS の項目を、画面が使う形にする", async () => {
  expect(await read()).toEqual({
    handle: "handle",
    fullName: "見本 太郎",
    title: "エンジニア",
    bio: "紹介",
    aside: "一言",
    location: "横浜",
    links: [{ label: "GitHub", url: "https://example.com/" }],
    freelanceSince: 2020,
    motd: ["ひとこと"],
    hobbies: [
      { name: "ゲーム", icon: "/images/hobbies/game.png", note: "少しだけ" },
    ],
    skills: [{ name: "Go", category: "backend", level: 2, comment: undefined }],
    learning: [
      {
        date: "2026-02-01",
        topic: "新しい本",
        kind: "本",
        note: undefined,
        link: undefined,
      },
    ],
  });
});

test("任意の一言、趣味、学習の記録がなくても読める", async () => {
  expect(await read({ aside: "", hobbies: [], learning: null })).toMatchObject({
    aside: undefined,
    hobbies: [],
    learning: [],
  });
});

test.each([
  "handle",
  "title",
  "bio",
  "full_name",
  "location",
  "links",
  "freelance_since",
  "motd",
  "skills",
])("必ず入る %s がなければ、失敗を伝える", async (name) => {
  await expect(read({ [name]: null })).rejects.toThrow(`profile の ${name}`);
});

test("フリーランスになった年が今年より先なら、失敗を伝える。年数が負になるため", async () => {
  vi.useFakeTimers({ now: new Date("2026-12-31T15:00:00.000Z") });
  // 日本では、もう2027年
  expect((await read({ freelance_since: 2027 })).freelanceSince).toBe(2027);
  await expect(read({ freelance_since: 2028 })).rejects.toThrow(
    "profile の freelance_since",
  );
});

test("プロフィールのリンクが http と https でなければ、失敗を伝える", async () => {
  await expect(
    read({ links: [{ label: "SNS", url: "javascript:alert(1)" }] }),
  ).rejects.toThrow("links の url");
});

test("繰り返しの行は、任意と決めた項目のほかが欠けていれば、失敗を伝える", async () => {
  await expect(
    read({ hobbies: [{ name: "ゲーム", icon: "hobbies/game.png" }] }),
  ).rejects.toThrow("hobbies の note");
  await expect(
    read({ learning: [{ date: "2026-02-01T00:00:00.000Z", topic: "本" }] }),
  ).rejects.toThrow("learning の kind");
  await expect(read({ motd: [{ fieldId: "motd_item" }] })).rejects.toThrow(
    "motd の text",
  );
});

test("スキルの段階が1〜5でないか、分類が決まった言葉でなければ、失敗を伝える", async () => {
  const skill = { name: "Go", category: ["backend"], level: 2 };
  await expect(read({ skills: [{ ...skill, level: 6 }] })).rejects.toThrow(
    "skills の level",
  );
  await expect(
    read({ skills: [{ ...skill, category: ["infra"] }] }),
  ).rejects.toThrow("skills の category");
});
