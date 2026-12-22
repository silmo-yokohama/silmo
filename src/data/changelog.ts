// 設計: DAT-changelog
import type { Change } from '@/domain/changelog';

import changelog from './changelog.json';

/** 更新履歴。新しい順に書いてある。形は changelog.test.ts で確かめる */
export const CHANGELOG = changelog as Change[];
