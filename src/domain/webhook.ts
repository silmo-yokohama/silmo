// 仕様: API-revalidate, API-common
// 設計: ARC-api
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * microCMS の Webhook の署名が合っているか。署名は、シークレットと本文から計算した HMAC-SHA256 の16進数
 * @param body 届いたままの本文。読み取ってから文字に戻すと、署名が合わなくなる
 */
export function isSignedByMicrocms(
  body: Uint8Array,
  signature: string | null,
  secret: string,
): boolean {
  if (signature === null) return false;
  const expected = Buffer.from(
    createHmac("sha256", secret).update(body).digest("hex"),
  );
  const actual = Buffer.from(signature);
  // 比べるのにかかった時間から、正しい署名を1文字ずつ探られないようにする。長さが違うと比べられない
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
