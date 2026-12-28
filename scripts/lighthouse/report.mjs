// 仕様: OVW-quality
// 仕様: docs/development/quality.md#lighthouse-の計測
// 測るページと回数を決め、Lighthouse の結果から PR に出す表を作る

/**
 * Lighthouse の結果（JSON）のうち、読む所
 * @typedef {object} RawResult
 * @property {{ message: string }} [runtimeError] ページを開けなかったときに入る
 * @property {Record<string, { score: number | null, auditRefs: { id: string, weight: number }[] }>} categories
 * @property {Record<string, { title: string, score: number | null, numericValue?: number }>} audits
 */

/**
 * 1ページを1回測った結果
 * @typedef {object} Measurement
 * @property {number[]} scores 点数。並びは CATEGORIES と同じ
 * @property {string[]} misses 目標に届いていない所
 */

/** 点数の種類。Lighthouse での名前と、品質の目標での呼び名 */
const CATEGORIES = /** @type {const} */ ([
  ["performance", "性能"],
  ["accessibility", "アクセシビリティ"],
  ["best-practices", "ベストプラクティス"],
  ["seo", "SEO"],
]);

/** 測る点数の種類。Lighthouse に渡す名前 */
export const CATEGORY_IDS = CATEGORIES.map(([id]) => id);

/** 点数の並びの中の、性能の場所 */
const PERFORMANCE = CATEGORY_IDS.indexOf("performance");

/** 目標に届かないか測れなかったページを、あと何回測るか。機械の混み具合で1回だけ下がったものを、低い点として出さないため */
const RETRIES = 2;

// 品質の目標（OVW-quality）の「速さ」の数
const TARGET_SCORE = 90;
const TARGET_LCP_MS = 2500;
const TARGET_CLS = 0.1;

/** 項目1つの合格の点。Lighthouse が緑で出す境目で、上の目標を変えても変えない */
const PASSED_AUDIT = 0.9;

/**
 * sitemap.xml に載っているページの住所のうち、ホスト名のあと。ページを足せば、ここにも出る
 * @param {string} sitemap
 */
export const pathsFromSitemap = (sitemap) =>
  [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(
    ([, url]) => new URL(url ?? "").pathname,
  );

/**
 * 小数の桁を決めて切り上げる。四捨五入だと、目標を少し超えた値が、目標と同じ数に見えるため。
 * 先に細かい桁を丸めるのは、小数の計算の誤差で1つ上がらないようにするため
 * @param {number} value
 * @param {number} digits
 */
function ceilTo(value, digits) {
  const scale = 10 ** digits;
  return Math.ceil(Number((value * scale).toFixed(6))) / scale;
}

/**
 * 結果を読む。測れていなければ undefined
 * @param {RawResult} raw
 * @returns {Measurement | undefined}
 */
export function readMeasurement({ runtimeError, categories, audits }) {
  if (runtimeError) return undefined;
  /** @type {number[]} */
  const scores = [];
  /** @type {string[]} */
  const misses = [];
  for (const [id, name] of CATEGORIES) {
    const category = categories[id];
    if (typeof category?.score !== "number") return undefined;
    const score = Math.round(category.score * 100);
    scores.push(score);
    if (score >= TARGET_SCORE) continue;
    const causes = category.auditRefs
      .filter(({ weight }) => weight > 0)
      .map((ref) => audits[ref.id])
      .filter(
        (audit) =>
          typeof audit?.score === "number" && audit.score < PASSED_AUDIT,
      )
      .map((audit) => audit?.title);
    const note = causes.length > 0 ? `（${causes.join("、")}）` : "";
    misses.push(`${name} ${score}点${note}`);
  }
  const lcp = audits["largest-contentful-paint"]?.numericValue ?? 0;
  if (lcp > TARGET_LCP_MS)
    misses.push(
      `いちばん大きい中身が出るまで ${Math.ceil(lcp) / 1000}秒（目標は${TARGET_LCP_MS / 1000}秒以内）`,
    );
  const cls = audits["cumulative-layout-shift"]?.numericValue ?? 0;
  if (cls > TARGET_CLS)
    misses.push(`画面のずれ ${ceilTo(cls, 4)}（目標は${TARGET_CLS}以下）`);
  return { scores, misses };
}

/**
 * Lighthouse の出力（JSON の文）を読む。文が途中で切れているなどして読めなければ、測れなかったことにして undefined。
 * 例外のままだと、ほかのページの結果まで消えるため
 * @param {string} output
 * @returns {Measurement | undefined}
 */
export function parseMeasurement(output) {
  /** @type {RawResult} */
  let raw;
  try {
    raw = JSON.parse(output);
  } catch {
    return undefined;
  }
  return readMeasurement(raw);
}

/**
 * 何回か測ったうち、性能の点がまん中の回。2回なら低いほう。1回も測れていなければ undefined
 * @param {(Measurement | undefined)[]} measurements
 */
export function pickMiddle(measurements) {
  const sorted = measurements
    .filter((item) => item !== undefined)
    .sort(
      (a, b) => (a.scores[PERFORMANCE] ?? 0) - (b.scores[PERFORMANCE] ?? 0),
    );
  return sorted[Math.floor((sorted.length - 1) / 2)];
}

/**
 * ページを順に測る。全部のページで続けて失敗して時間を使い切らないように、最初のページを測れなければ、そこでやめる
 * @param {string[]} paths
 * @param {(path: string) => Measurement | undefined} measure 1ページを1回測る
 */
export function measurePages(paths, measure) {
  if (paths.length === 0) throw new Error("測るページがない");
  return paths.map((path, index) => {
    const measurements = [measure(path)];
    if (measurements[0]?.misses.length !== 0)
      for (let count = 0; count < RETRIES; count += 1)
        measurements.push(measure(path));
    const measurement = pickMiddle(measurements);
    if (index === 0 && !measurement)
      throw new Error("最初のページを測れなかった");
    return { path, measurement };
  });
}

/**
 * PR に出す文
 * @param {{ path: string, measurement: Measurement | undefined }[]} pages
 */
export function toMarkdown(pages) {
  const rows = pages.map(({ path, measurement }) => {
    const cells = CATEGORIES.map((_, index) => {
      const score = measurement?.scores[index];
      if (score === undefined) return "測れず";
      return score < TARGET_SCORE ? `**${score}**` : `${score}`;
    });
    return `| ${[`\`${path}\``, ...cells].join(" | ")} |`;
  });
  const notes = pages.flatMap(({ path, measurement }) => {
    if (!measurement) return [`- \`${path}\`: 測れなかった`];
    return measurement.misses.map((miss) => `- \`${path}\`: ${miss}`);
  });
  return [
    notes.length === 0
      ? "全部のページが、品質の目標に届いている。"
      : "品質の目標に届いていないか、測れなかった所がある。点が低くても、マージは止まらない。",
    "",
    ...(notes.length === 0 ? [] : [...notes, ""]),
    `| ページ | ${CATEGORIES.map(([, name]) => name).join(" | ")} |`,
    `| --- |${" ---: |".repeat(CATEGORIES.length)}`,
    ...rows,
    "",
    "スマホの計測。中身は架空の見本なので、公開したサイトの点とは違う。性能の点は、測るたびに少し動く。",
    "",
  ].join("\n");
}
