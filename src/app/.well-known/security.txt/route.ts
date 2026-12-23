// 仕様: SCR-common, OVW-quality
// 設計: ARC-guards
import { securityTxt } from "@/domain/about-files";

export const dynamic = "force-static";

// 応答の種類に文字コードを付ける
const headers = { "Content-Type": "text/plain; charset=utf-8" };

export const GET = () =>
  new Response(securityTxt(new Date(process.env["BUILD_TIME"]!)), { headers });
