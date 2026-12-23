// 仕様: SCR-common, SCR-terminal
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { readSource } from "./read-source";

const fetchMock = vi.fn<(url: string) => Promise<Response>>();
const browser = new EventTarget();
let connected = true;

beforeEach(() => {
  connected = true;
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("window", browser);
  vi.stubGlobal("navigator", {
    get onLine() {
      return connected;
    },
  });
});
afterEach(() => void vi.unstubAllGlobals());

const reconnect = () => {
  connected = true;
  browser.dispatchEvent(new Event("online"));
};

test("2回目は待たせずに出す。失敗は控えない", async () => {
  fetchMock.mockResolvedValueOnce(new Response("", { status: 500 }));
  await expect(readSource("works/a b.md")).rejects.toThrow("HTTP 500");
  fetchMock.mockResolvedValueOnce(new Response("# 中身"));
  expect(await readSource("works/a b.md")).toBe("# 中身");
  expect(await readSource("works/a b.md")).toBe("# 中身");
  expect(fetchMock.mock.calls).toEqual([
    ["/api/source/works/a%20b.md"],
    ["/api/source/works/a%20b.md"],
  ]);
});

test("通信が切れている間は待ち、つながったら読む", async () => {
  connected = false;
  fetchMock.mockResolvedValueOnce(new Response("# 中身"));
  const reading = readSource("offline.md");
  await Promise.resolve();
  expect(fetchMock).not.toHaveBeenCalled();
  reconnect();
  expect(await reading).toBe("# 中身");
});

test("読んでいる途中で切れたら、つながったあとにやり直す", async () => {
  fetchMock.mockImplementationOnce(() => {
    connected = false;
    // やり直しが待ち始めたあとに、つながる
    setTimeout(reconnect);
    return Promise.reject(new TypeError("Failed to fetch"));
  });
  fetchMock.mockResolvedValueOnce(new Response("# 中身"));
  expect(await readSource("dropped.md")).toBe("# 中身");
});

test("つながっているのに読めなければ、待たずに失敗を伝える", async () => {
  fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
  await expect(readSource("broken.md")).rejects.toThrow("Failed to fetch");
});
