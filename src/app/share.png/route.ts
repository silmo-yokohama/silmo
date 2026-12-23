// 仕様: SCR-common
// 設計: ARC-pages
import { getProfile } from "@/data/profile";
import { profileCard } from "@/domain/share";

import { shareImage } from "../share-image";

export const dynamic = "force-static";

/** 専用の画像がないページは、全部これを使う */
export const GET = async () => shareImage(profileCard(await getProfile()));
