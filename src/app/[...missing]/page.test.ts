// 仕様: SCR-notfound
// 設計: ARC-pages
import { expect, test } from "vitest";

import * as page from "./page";

test("空の一覧でも置いておく。消すと、ない住所が404ではなく200で返る", () => {
  expect(page.generateStaticParams()).toEqual([]);
});
