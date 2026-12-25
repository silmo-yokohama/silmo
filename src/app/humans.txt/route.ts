// 仕様: SCR-common
import { PLAIN_TEXT } from "@/app/plain-text";
import { getProfile } from "@/data/profile";
import { humansTxt } from "@/domain/about-files";

export const dynamic = "force-static";

export async function GET(): Promise<Response> {
  const { handle } = await getProfile();
  const builtAt = new Date(process.env["BUILD_TIME"]!);
  return new Response(humansTxt(handle, builtAt), { headers: PLAIN_TEXT });
}
