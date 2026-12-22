// 仕様: OVW-quality
import type { Profile } from './profile';

/** 検索エンジンに伝えるスキルの数 */
const TOP_SKILLS = 5;

/** 検索エンジンに、誰のサイトかを伝えるデータ（schema.org の Person） */
export function personJsonLd(profile: Profile, url: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.fullName,
    alternateName: profile.handle,
    jobTitle: profile.title,
    url,
    sameAs: profile.links.map((link) => link.url),
    // 段階の高い順
    knowsAbout: [...profile.skills]
      .sort((a, b) => b.level - a.level)
      .slice(0, TOP_SKILLS)
      .map(({ name }) => name),
  };
}

/** `<script>` に入れる文にする。中の文でタグが閉じないよう、`<` を書き換える */
export const toScriptJson = (value: unknown) => JSON.stringify(value).replaceAll('<', '\\u003c');
