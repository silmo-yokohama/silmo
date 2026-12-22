'use client';
// 仕様: SCR-contact
import type { ReactNode } from 'react';

import { ContactForm } from '@/features/contact/ContactForm';
import { useShowDelivery } from '@/features/layout/editor-context';

/** フォームと、枠のターミナルをつなぐ。送り始めたら、ターミナルに進み具合を出す */
export function ContactSection({ children }: { children: ReactNode }) {
  return (
    // 書いた内容を、Clarity の記録に残さない（SCR-legal）
    <div data-clarity-mask="true">
      <ContactForm onSend={useShowDelivery()}>{children}</ContactForm>
    </div>
  );
}
