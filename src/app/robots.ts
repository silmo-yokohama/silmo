// 仕様: SCR-common
import type { MetadataRoute } from "next";

import { toSiteUrl } from "@/domain/site";

/** 検索に出さないものは、ここで止めずに応答の印（noindex）で伝える。ここで止めると、印を読みに来られないため */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: toSiteUrl("/sitemap.xml"),
  };
}
