// 仕様: OVW-promises
// 設計: ARC-services, ARC-pages, DAT-careers, DAT-sandboxes, DAT-profile
import { readFileSync } from "node:fs";

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { getProfile } from "./profile";
import { getProjects } from "./projects";
import { SAMPLES } from "./samples";
import { getWorks } from "./works";

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("MICROCMS_SERVICE_DOMAIN", "example");
  vi.stubEnv("MICROCMS_API_KEY", "dummy");
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  fetchMock.mockReset();
});

const list = (contents: readonly object[], totalCount = contents.length) =>
  Response.json({ contents, totalCount, offset: 0, limit: 100 });

/** 設計書の表にある、microCMS の項目の名前 */
function fieldsInDesign(section: string): string[] {
  const design = readFileSync(
    new URL("../../docs/design/data.md", import.meta.url),
    "utf8",
  );
  const table = design.split(`## ${section} `)[1]?.split("\n## ")[0] ?? "";
  return [...table.matchAll(/^\| (`[^|]+) \|/gm)].flatMap((row) =>
    [...(row[1] ?? "").matchAll(/`([^`]+)`/g)].map((name) => name[1] ?? ""),
  );
}

describe.each([
  {
    api: "careers",
    section: "DAT-careers",
    read: getWorks,
    found: () => list(SAMPLES.careers),
  },
  {
    api: "sandboxes",
    section: "DAT-sandboxes",
    read: getProjects,
    found: () => list(SAMPLES.sandboxes),
  },
  {
    api: "profile",
    section: "DAT-profile",
    read: getProfile,
    found: () => Response.json(SAMPLES.profile),
  },
])("$api", ({ api, section, read, found }) => {
  test("設計書の表にある項目だけを頼む。前のサイトの項目は読まない", async () => {
    fetchMock.mockResolvedValue(found());
    await read();
    const url = new URL(String(fetchMock.mock.calls[0]?.[0]));
    expect(url.pathname).toBe(`/api/v1/${api}`);
    const asked = url.searchParams.get("fields")?.split(",") ?? [];
    expect(asked.filter((name) => name !== "id").sort()).toEqual(
      fieldsInDesign(section).sort(),
    );
  });

  test("鍵をヘッダーで送り、IDと、一度に読める上限の件数を頼む", async () => {
    fetchMock.mockResolvedValue(found());
    await read();
    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(new Headers(init?.headers).get("X-MICROCMS-API-KEY")).toBe("dummy");
    if (api === "profile") return;
    const { searchParams } = new URL(String(url));
    expect(searchParams.get("fields")?.split(",")).toContain("id");
    expect(searchParams.get("limit")).toBe("100");
  });

  test("更新の知らせで「古い」と印を付ける名前で控え、知らせがなくても1時間たったら読み直す", async () => {
    fetchMock.mockResolvedValue(found());
    await read();
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({
      next: { tags: [api], revalidate: 3600 },
    });
  });

  test("microCMS が落ちているか、断られたら、空にせずに失敗を伝える", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));
    await expect(read()).rejects.toThrow();
    fetchMock.mockResolvedValue(Response.json({}, { status: 503 }));
    await expect(read()).rejects.toThrow("503");
    fetchMock.mockResolvedValue(Response.json({}, { status: 404 }));
    await expect(read()).rejects.toThrow("404");
  });

  test("鍵がなければ、見本に替えずに失敗を伝える", async () => {
    vi.stubEnv("MICROCMS_API_KEY", "");
    await expect(read()).rejects.toThrow("環境変数");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("見本を頼まれたときは、microCMS につながない", async () => {
    vi.stubEnv("USE_SAMPLE_CONTENT", "1");
    await expect(read()).resolves.toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("見本を頼まれていないか、Vercel の上なら、見本を出さない", async () => {
    fetchMock.mockResolvedValue(found());
    vi.stubEnv("USE_SAMPLE_CONTENT", "0");
    await read();
    expect(fetchMock).toHaveBeenCalledOnce();
    vi.stubEnv("USE_SAMPLE_CONTENT", "1");
    vi.stubEnv("VERCEL", "1");
    await expect(read()).rejects.toThrow("Vercel");
  });
});

test("個人開発は、新しく公開した順に頼む", async () => {
  fetchMock.mockResolvedValue(list(SAMPLES.sandboxes));
  await getProjects();
  const url = new URL(String(fetchMock.mock.calls[0]?.[0]));
  expect(url.searchParams.get("orders")).toBe("-publishedAt");
});

test("一度に読める件数を超えたら、黙って一部だけを出さずに失敗を伝える", async () => {
  fetchMock.mockResolvedValue(list(SAMPLES.careers, 101));
  await expect(getWorks()).rejects.toThrow("100件を超えました");
});
