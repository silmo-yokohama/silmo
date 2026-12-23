// 仕様: SCR-readme
import type { Metadata } from 'next';

import { SITE } from '@/domain/site';
import { pageMetadata } from '@/features/share/page-metadata';

import { ReadmePage } from './ReadmePage';

export const metadata: Metadata = {
  ...pageMetadata({
    title: SITE.title,
    path: '/',
    description:
      'フリーランスフロントエンドエンジニア、SilMo（清水陽平）のサイトです。業務経歴、個人開発、スキルを、コードエディタ風の画面とターミナルで見られます。',
  }),
  title: { absolute: SITE.title },
};

export default ReadmePage;
