// 仕様: SCR-readme
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { README_GUIDE, README_HINT, type readmeContent } from '@/domain/documents';
import { toPath } from '@/domain/files';
import type { Profile } from '@/domain/profile';

import { CATEGORY_LABELS } from './SkillTable';

type Props = {
  profile: Profile;
  content: ReturnType<typeof readmeContent>;
  /** 新しい業務経歴のリンク。別の機能の部品なので、ページから受け取る。1件もなければ見出しごと出さない */
  recentWorks: ReactNode;
};

export function ReadmePreview({ profile, content, recentWorks }: Props) {
  return (
    <>
      <h1>silmo</h1>
      <div className="profile-card">
        <Image
          src={profile.avatar}
          alt={`${profile.fullName}の似顔絵`}
          width={128}
          height={128}
          loading="eager"
          className="profile-avatar"
        />
        <div>
          <p className="profile-name">
            {profile.fullName}
            <span>{profile.handle}</span>
          </p>
          <p className="text-muted">{profile.title}</p>
          <p className="profile-links">
            {profile.links.map((link) => (
              <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">
                {link.label}
              </a>
            ))}
            <Link href="/contact" scroll={false}>
              お問い合わせ
            </Link>
          </p>
        </div>
      </div>
      <p>{profile.bio}</p>
      <p>{profile.aside}</p>
      <dl className="profile-facts">
        {content.facts.map(({ label, value }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <h2>使っている技術</h2>
      <dl className="facts">
        {content.skills.map(([category, skills]) => (
          <div key={category}>
            <dt>{CATEGORY_LABELS[category] ?? category}</dt>
            <dd>
              <ul className="chips">
                {skills.map(({ name }) => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
      <p>
        段階と経験年数は
        <Link href="/skills.yml" scroll={false}>
          skills.yml
        </Link>
        にあります。
      </p>

      {recentWorks && (
        <>
          <h2>最近の仕事</h2>
          {recentWorks}
          <p>
            <Link href="/works" scroll={false}>
              業務経歴を全部見る
            </Link>
          </p>
        </>
      )}

      <h2>趣味</h2>
      <ul className="hobby-list">
        {profile.hobbies.map(({ name, icon, note }) => (
          <li key={name}>
            <Image src={icon} alt="" width={48} height={48} className="pixel-image" />
            <div>
              <strong>{name}</strong>
              <p>{note}</p>
            </div>
          </li>
        ))}
      </ul>

      <h2>このサイトの歩き方</h2>
      <ul>
        {README_GUIDE.map(({ file, note }) => (
          <li key={file}>
            <Link href={toPath(file)} scroll={false}>
              {file.replace('/README.md', '')}
            </Link>
            : {note}
          </li>
        ))}
      </ul>
      <p>{README_HINT}</p>

      <h2>CHANGELOG</h2>
      <dl className="changes">
        {content.changes.map(([date, items]) => (
          <div key={date}>
            <dt>
              <time dateTime={date}>{date}</time>
            </dt>
            <dd>
              <ul>
                {items.map(({ kind, summary }) => (
                  <li key={summary}>
                    <span className="change-kind">{kind}</span>
                    <span>{summary}</span>
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}
