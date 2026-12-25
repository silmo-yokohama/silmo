// 仕様: SCR-projects, SCR-project
// 設計: DAT-sandboxes, ARC-guards
import { expect, test, vi } from "vitest";

import type { Content } from "./fields";
import { readList } from "./microcms";
import { getProject, getProjects } from "./projects";

vi.mock(import("./microcms"), async (original) => ({
  ...(await original()),
  readList: vi.fn<typeof readList>(),
}));

const SANDBOX: Content = {
  id: "app",
  name: "アプリ",
  status: ["paused"],
  start: "2026-01-01T00:00:00.000Z",
  summary: "分け合う",
  stack: ["Next.js", "Go"],
  links: { fieldId: "links", repo: "https://example.com/a" },
  why: "なくすため",
  purpose: ["学習"],
};
const read = async (...contents: Content[]) => {
  vi.mocked(readList).mockResolvedValue(contents);
  return getProjects();
};

test("microCMS の項目を、画面が使う形にする", async () => {
  expect(await read(SANDBOX)).toEqual([
    {
      id: "app",
      name: "アプリ",
      status: "paused",
      period: { start: "2026-01", end: undefined },
      summary: "分け合う",
      stack: ["Next.js", "Go"],
      purpose: "学習",
      links: { repo: "https://example.com/a", site: undefined },
      why: "なくすため",
    },
  ]);
});

test("http と https のほかの住所は、リンクにしない", async () => {
  const links = { repo: "javascript:alert(1)", site: "https://example.com/" };
  const [project] = await read({ ...SANDBOX, links });
  expect(project?.links).toEqual({
    repo: undefined,
    site: "https://example.com/",
  });
});

test.each(["name", "status", "start", "summary", "stack", "purpose"])(
  "必ず入る %s がなければ、失敗を伝える",
  async (name) => {
    await expect(read({ ...SANDBOX, [name]: null })).rejects.toThrow(
      `sandboxes/app の ${name}`,
    );
  },
);

test("終わりの月があれば読む", async () => {
  const [project] = await read({ ...SANDBOX, end: "2026-05-01T00:00:00.000Z" });
  expect(project?.period).toEqual({ start: "2026-01", end: "2026-05" });
});

test("状態が決まった言葉でなければ、失敗を伝える", async () => {
  await expect(read({ ...SANDBOX, status: ["done"] })).rejects.toThrow(
    "sandboxes/app の status",
  );
});

test("新しく公開した順に頼み、届いた順のまま返す", async () => {
  const projects = await read({ ...SANDBOX, id: "new" }, SANDBOX);
  expect(projects.map(({ id }) => id)).toEqual(["new", "app"]);
  expect(readList).toHaveBeenLastCalledWith("sandboxes", expect.anything(), {
    orders: "-publishedAt",
  });
});

test("ID で1件だけ読む。ない ID なら、見つからない", async () => {
  vi.mocked(readList).mockResolvedValue([SANDBOX]);
  expect((await getProject("app"))?.id).toBe("app");
  expect(await getProject("nothing")).toBeUndefined();
});
