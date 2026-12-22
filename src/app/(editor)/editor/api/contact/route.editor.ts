// 設計: ARC-api, ARC-guards
import { checkBotId } from 'botid/server';

import { createContact, storesContacts } from '@/data/contacts';
import { readContact } from '@/domain/contact';

/** 問い合わせを受け取る。`stored` は、本当に残したか。プレビューと手元では残さない */
export async function POST(request: Request) {
  try {
    // 有料の判定に切り替わらないように、無料の段階（basic）を名指しする。画面の側と同じにする
    const { isBot } = await checkBotId({ advancedOptions: { checkLevel: 'basic' } });
    if (isBot) return Response.json({}, { status: 403 });

    const received = readContact(await request.json().catch(() => null));
    if (received.type === 'trapped') return Response.json({}, { status: 403 });
    if (received.type === 'invalid') {
      return Response.json({ errors: received.errors }, { status: 400 });
    }

    const stored = storesContacts();
    if (stored) await createContact(received.contact);
    return Response.json({ stored });
  } catch (error) {
    // 問い合わせの中身は個人情報なので、記録に残さない
    console.error('問い合わせを受け取れませんでした:', error instanceof Error ? error.message : '');
    return Response.json({}, { status: 500 });
  }
}
