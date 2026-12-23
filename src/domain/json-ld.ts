// 仕様: SCR-common, OVW-promises
// 設計: ARC-guards
import { AVATAR, type Profile } from "./profile";
import { SITE_URL, toSiteUrl } from "./site";

/**
 * 誰のサイトかを、検索エンジンに伝えるデータ（schema.org の Person）
 * @returns `script` のタグに直接書ける文字
 */
export function personJsonLd({
  fullName,
  handle,
  title,
  links,
}: Pick<Profile, "fullName" | "handle" | "title" | "links">): string {
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: fullName,
    alternateName: handle,
    jobTitle: title,
    url: SITE_URL,
    image: toSiteUrl(AVATAR),
    sameAs: links.map(({ url }) => url),
  };
  // 中身に `</script>` があっても、そこでタグが閉じないようにする
  return JSON.stringify(person).replaceAll("<", "\\u003c");
}
