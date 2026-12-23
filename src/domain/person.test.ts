// 仕様: OVW-quality
import { expect, test } from 'vitest';

import { personJsonLd, toScriptJson } from './person';
import type { Profile } from './profile';

const PROFILE: Profile = {
  handle: 'Mihon',
  fullName: '見本 太郎',
  title: 'エンジニア',
  bio: '紹介文',
  aside: 'ひとこと',
  avatar: '/images/avatar.png',
  location: '横浜',
  links: [{ label: 'GitHub', url: 'https://example.com/' }],
  freelanceSince: 2020,
  motd: [],
  skills: [{ name: 'Go', category: 'backend', level: 3 }],
  hobbies: [],
  learning: [],
  learningOrigin: 'sample',
};

test('公開してよい項目だけを出す。生年月日は出さない', () => {
  const person = personJsonLd(PROFILE, 'https://example.com');
  expect(Object.keys(person).sort()).toEqual([
    '@context',
    '@type',
    'alternateName',
    'jobTitle',
    'knowsAbout',
    'name',
    'sameAs',
    'url',
  ]);
});

test('スキルは、段階の高い順に5つまで伝える', () => {
  const skills = [1, 5, 3, 2, 4, 5].map((level, i) => ({ name: `${i}`, category: 'a', level }));
  const person = personJsonLd({ ...PROFILE, skills }, 'https://example.com');
  expect(person.knowsAbout).toEqual(['1', '5', '4', '2', '3']);
});

test('中の文では、script のタグを閉じられない', () => {
  const json = toScriptJson({ name: '</script><script>alert(1)</script>' });
  expect(json).not.toContain('<');
  expect(JSON.parse(json)).toEqual({ name: '</script><script>alert(1)</script>' });
});
