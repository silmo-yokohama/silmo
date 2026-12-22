// 仕様: SCR-terminal
/** 読んだソースの控え。同じファイルを2回目に出すときは、待たせない */
const sources = new Map<string, string>();

/** 通信が切れていたら、つながるまで待つ。画面の移動と違って、自前の fetch は Next.js が待ってくれない */
function online(): Promise<void> {
  if (navigator.onLine) return Promise.resolve();
  return new Promise((resolve) =>
    window.addEventListener('online', () => resolve(), { once: true }),
  );
}

/** ファイルのソースを、サイトの API から読む。読めなければ投げる */
export async function readSource(file: string): Promise<string> {
  const known = sources.get(file);
  if (known !== undefined) return known;
  await online();
  const response = await fetch(`/api/source/${file.split('/').map(encodeURIComponent).join('/')}`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const source = await response.text();
  sources.set(file, source);
  return source;
}
