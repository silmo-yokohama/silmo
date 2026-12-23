// 仕様: SCR-common
import { getProfile } from "@/data/profile";
import { humansTxt } from "@/domain/about-files";

export const dynamic = "force-static";

const headers = { "Content-Type": "text/plain; charset=utf-8" };

export async function GET(): Promise<Response> {
  const { handle } = await getProfile();
  const builtAt = new Date(process.env["BUILD_TIME"]!);
  return new Response(humansTxt(handle, builtAt), { headers });
}
