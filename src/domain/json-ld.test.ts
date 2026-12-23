// 仕様: SCR-common, OVW-promises
// 設計: ARC-guards
import { expect, test } from "vitest";

import { personJsonLd } from "./json-ld";

const profile = {
  fullName: "見本 太郎",
  handle: "handle",
  title: "エンジニア",
  links: [{ label: "GitHub", url: "https://example.com/github" }],
};

test("氏名、ハンドル、肩書き、サイトの住所、似顔絵、リンクだけを伝える", () => {
  // 住んでいる市など、ほかの項目を渡しても入れない
  const json = personJsonLd({ ...profile, ...{ location: "横浜" } });
  expect(JSON.parse(json)).toEqual({
    "@context": "https://schema.org",
    "@type": "Person",
    name: "見本 太郎",
    alternateName: "handle",
    jobTitle: "エンジニア",
    url: "https://silmo.jp",
    image: "https://silmo.jp/images/avatar.png",
    sameAs: ["https://example.com/github"],
  });
});

test("中身に閉じるタグがあっても、script のタグを閉じない。読むと元の文字に戻る", () => {
  const title = "</script><script>alert(1)</script>";
  const json = personJsonLd({ ...profile, title });
  expect(json).not.toContain("<");
  expect(JSON.parse(json)).toMatchObject({ jobTitle: title });
});
