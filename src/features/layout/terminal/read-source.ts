// 仕様: SCR-common, SCR-terminal
// 設計: ARC-api

/** 読んだソースの控え。同じファイルを2回目に出すときは、待たせない */
const sources = new Map<string, string>();

/** つながるまで待って読む。画面の移動と違って、自分で呼ぶ fetch は Next.js が待ってくれない */
async function fetchWhenOnline(url: string): Promise<Response> {
  while (!navigator.onLine) {
    await new Promise((resolve) =>
      window.addEventListener("online", resolve, { once: true }),
    );
  }
  try {
    return await fetch(url);
  } catch (error) {
    // 読んでいる途中で切れたら、つながるのを待ってやり直す
    if (navigator.onLine) throw error;
    return fetchWhenOnline(url);
  }
}

/** ファイルのソースを、サイトの API から読む。読めなければ投げる */
export async function readSource(file: string): Promise<string> {
  const known = sources.get(file);
  if (known !== undefined) return known;
  const path = file.split("/").map(encodeURIComponent).join("/");
  const response = await fetchWhenOnline(`/api/source/${path}`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const source = await response.text();
  sources.set(file, source);
  return source;
}
