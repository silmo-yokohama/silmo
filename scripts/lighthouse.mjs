// 仕様: OVW-quality
// 仕様: docs/development/quality.md#lighthouse-の計測
// 組み立てたサイトを手元で動かし、sitemap.xml に載っている全部のページを Lighthouse のスマホ計測で測って、表にして出す。
// 点が低くても失敗にしない。サイトを動かせないときと、最初のページを測れないときだけ失敗にする
import { spawn, spawnSync } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath } from "node:url";

import {
  CATEGORY_IDS,
  measurePages,
  pathsFromSitemap,
  readMeasurement,
  toMarkdown,
} from "./lighthouse/report.mjs";

const PORT = 3100;
const ORIGIN = `http://localhost:${PORT}`;

/** @param {string} name */
const bin = (name) =>
  fileURLToPath(new URL(`../node_modules/.bin/${name}`, import.meta.url));

// 先に動いているものがあると、そちらを測ってしまう
const occupied = await fetch(ORIGIN).then(
  () => true,
  () => false,
);
if (occupied) throw new Error(`${PORT} 番のポートで、別のものが動いている`);

const server = spawn(bin("next"), ["start", "--port", `${PORT}`], {
  stdio: ["ignore", process.stderr, process.stderr],
});

/** 動き出すのを30秒まで待ち、sitemap.xml を返す */
async function waitForSitemap() {
  for (let count = 0; count < 60; count += 1) {
    const response = await fetch(`${ORIGIN}/sitemap.xml`).catch(() => null);
    if (response?.ok) return response.text();
    await sleep(500);
  }
  throw new Error("サイトが動き出さない");
}

/** @param {string} path */
function measure(path) {
  const { status, stdout, stderr } = spawnSync(
    bin("lighthouse"),
    [
      `${ORIGIN}${path}`,
      "--quiet",
      "--output=json",
      "--locale=ja",
      `--only-categories=${CATEGORY_IDS.join(",")}`,
      "--disable-full-page-screenshot",
      // 失敗の記録を、道具の作者へ送らない
      "--no-enable-error-reporting",
      "--chrome-flags=--headless=new",
    ],
    { encoding: "utf8", timeout: 90_000, maxBuffer: 64 * 1024 * 1024 },
  );
  const measurement =
    status === 0 ? readMeasurement(JSON.parse(stdout)) : undefined;
  // 表は標準出力に出すので、途中の様子は混ぜない
  console.error(path, measurement?.scores.join(" / ") ?? `測れず ${stderr}`);
  return measurement;
}

try {
  const paths = pathsFromSitemap(await waitForSitemap());
  process.stdout.write(toMarkdown(measurePages(paths, measure)));
} finally {
  server.kill();
}
