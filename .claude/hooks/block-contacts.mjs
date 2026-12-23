// 仕様: OVW-promises
// 設計: DAT-contacts
// microCMS の道具が呼ばれる前に動き、問い合わせ（contacts）を触る呼び出しを止める。
// コネクタに付けた名前や、道具の種類が変わっても効くように、名前ではなく、渡す API の名前で見分ける
import { realpathSync } from "node:fs";
import { text } from "node:stream/consumers";
import { fileURLToPath } from "node:url";

/**
 * 道具に渡す値のどれかが、問い合わせの API を指しているか
 * @param {unknown} call Claude Code が渡す、道具の呼び出しの中身
 */
export function touchesContacts(call) {
  const input =
    typeof call === "object" && call !== null && "tool_input" in call
      ? call.tool_input
      : undefined;
  // 形が違って確かめられないときは、触るものと見なして止める
  if (typeof input !== "object" || input === null) return true;
  return Object.values(input).some(
    (value) =>
      typeof value === "string" && /^\/?contacts(?:[/?]|$)/i.test(value.trim()),
  );
}

if (
  process.argv[1] &&
  realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  if (touchesContacts(JSON.parse(await text(process.stdin)))) {
    console.error(
      "問い合わせ（contacts）は、個人情報なので AI からは読まず、書かない。持ち主が microCMS の管理画面で見る",
    );
    process.exitCode = 1;
  }
}
