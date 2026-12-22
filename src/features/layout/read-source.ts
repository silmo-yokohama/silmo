// 仕様: SCR-terminal
/** 読んだソースの控え。同じファイルを2回目に出すときは、待たせない */
const sources = new Map<string, string>();

/** ファイルのソースを、サイトの API から読む。読めなければ投げる */
export async function readSource(file: string): Promise<string> {
  const known = sources.get(file);
  if (known !== undefined) return known;
  const response = await fetch(`/api/source/${file.split('/').map(encodeURIComponent).join('/')}`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const source = await response.text();
  sources.set(file, source);
  return source;
}
