// 仕様: SCR-common, OVW-quality
// 設計: ARC-guards
import { PLAIN_TEXT } from "@/app/plain-text";
import { securityTxt } from "@/domain/about-files";

export const dynamic = "force-static";

export const GET = () =>
  new Response(securityTxt(new Date(process.env["BUILD_TIME"]!)), {
    headers: PLAIN_TEXT,
  });
