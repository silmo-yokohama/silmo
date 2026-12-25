// 仕様: SCR-common, SCR-readme, SCR-notfound
import { describe, expect, test } from "vitest";

import {
  fileMetadata,
  MISSING_METADATA,
  pageMetadata,
  readmeMetadata,
  SITE_METADATA,
} from "./page-metadata";

test("題は「ページの名前 | SilMo」の形にする", () => {
  expect(SITE_METADATA.title).toMatchObject({ template: "%s | SilMo" });
  expect(
    pageMetadata({ title: "題", path: "/works/a", description: "要約" }),
  ).toMatchObject({
    title: "題",
    description: "要約",
    alternates: { canonical: "/works/a" },
  });
});

test("canonical は silmo.jp の住所になる", () => {
  expect(String(SITE_METADATA.metadataBase)).toBe("https://silmo.jp/");
});

test("ページの名前と住所は、画面の一覧と同じにする", () => {
  expect(fileMetadata("works/README.md", "説明")).toMatchObject({
    title: "業務経歴の一覧",
    alternates: { canonical: "/works" },
  });
  expect(fileMetadata("docs/skills.yml", "説明")).toMatchObject({
    title: "スキル",
    alternates: { canonical: "/skills.yml" },
  });
});

test("自己紹介の題は「ハンドル - 肩書き」にし、canonical は / にする", () => {
  const metadata = readmeMetadata({
    handle: "handle",
    fullName: "見本 太郎",
    title: "エンジニア",
  });
  expect(metadata).toMatchObject({
    title: { absolute: "handle - エンジニア" },
    alternates: { canonical: "/" },
  });
  expect(metadata.description).toContain("見本 太郎");
});

test("見つからない画面の題は「ファイルが見つかりません」にする", () => {
  expect(MISSING_METADATA.title).toBe("ファイルが見つかりません");
});

describe("共有したときのカード", () => {
  const page = { title: "題", path: "/works/a", description: "要約" };

  test("専用の画像がなければ、ロゴと氏名の画像を1200×630で出す", () => {
    expect(pageMetadata(page).openGraph).toMatchObject({
      url: "/works/a",
      siteName: "SilMo",
      images: [{ url: "/share.png", width: 1200, height: 630 }],
    });
  });

  test("専用の画像があれば、それを出す", () => {
    const image = { url: "/works/a/share.png", alt: "画像の説明" };
    expect(pageMetadata({ ...page, image }).openGraph).toMatchObject({
      images: [image],
    });
  });

  test("カードの題と説明は、ページのものがそのまま使われるように書かない", () => {
    const { openGraph, twitter } = pageMetadata(page);
    for (const card of [openGraph, twitter]) {
      expect(card).not.toHaveProperty("title");
      expect(card).not.toHaveProperty("description");
    }
  });

  test("X では、画像を大きく出す", () => {
    expect(pageMetadata(page).twitter).toMatchObject({
      card: "summary_large_image",
    });
  });

  test("見つからない画面には付けない", () => {
    expect(MISSING_METADATA).not.toHaveProperty("openGraph");
  });
});
