// 設計: DAT-contacts, ARC-guards
import { createClient } from 'microcms-js-sdk';

import type { Contact } from '@/domain/contact';

/**
 * 問い合わせを microCMS に残してよいか。
 * microCMS には試す場所がないので、本番のほか（プレビュー、手元）からは残さない
 */
export const storesContacts = () => process.env.VERCEL_ENV === 'production';

/** 問い合わせを1件残す。残せなければ投げる */
export async function createContact(contact: Contact): Promise<void> {
  const client = createClient({
    serviceDomain: process.env.MICROCMS_SERVICE_DOMAIN ?? '',
    apiKey: process.env.MICROCMS_API_KEY ?? '',
  });
  await client.create({
    endpoint: 'contacts',
    content: {
      name: contact.name,
      email: contact.email,
      // セレクトは、1つでも配列で送る
      subject: [contact.subject],
      message: contact.message,
      // API から作ったデータには、microCMS の初期値が入らない
      status: ['未対応'],
    },
  });
}
