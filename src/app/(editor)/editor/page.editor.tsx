// 仕様: SCR-readme
import type { Metadata } from 'next';

import { SITE } from '@/lib/constants';

import { ReadmePage } from './ReadmePage';

export const metadata: Metadata = {
  title: { absolute: SITE.title },
  alternates: { canonical: '/' },
};

export default ReadmePage;
