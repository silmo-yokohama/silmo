// 仕様: OVW-quality
import { getProfile } from '@/data/profile';
import { profileCard } from '@/domain/share';

import { shareImage } from '../share-image';

export const dynamic = 'force-static';

/** 自分の画像を持たないページは、全部これを使う */
export async function GET() {
  return shareImage(profileCard(await getProfile()));
}
