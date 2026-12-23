// 仕様: SCR-common, SCR-readme, SCR-notfound
import { expect, test } from "vitest";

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
  ).toEqual({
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
  expect(fileMetadata("skills.yml", "説明")).toMatchObject({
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
