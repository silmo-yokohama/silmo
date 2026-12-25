// 設計: DAT-contacts, ARC-guards, ARC-services
import type { Contact } from "@/domain/contact";
import { isProduction } from "@/domain/site";

import { createContactContent } from "./microcms";

/**
 * 問い合わせを microCMS に残してよいか。
 * microCMS には試す場所がないので、本番のほか（プレビュー、手元）からは残さない
 */
export const storesContacts = () => isProduction(process.env["VERCEL_ENV"]);

/** 問い合わせを1件残す。残せなければ投げる */
export async function createContact(contact: Contact): Promise<void> {
  await createContactContent({
    name: contact.name,
    email: contact.email,
    // セレクトは、1つでも配列で送る
    subject: [contact.subject],
    message: contact.message,
    // API から作ったデータには、microCMS の初期値が入らない
    status: ["未対応"],
  });
}
