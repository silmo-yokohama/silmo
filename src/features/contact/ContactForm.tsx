'use client';
// 仕様: SCR-contact
import { useEffect, useRef, useSyncExternalStore, type FormEvent, type ReactNode } from 'react';

import {
  CONTACT_LABELS,
  CONTACT_SUBJECTS,
  MESSAGE_MAX,
  REPLY_WITHIN,
  TRAP_FIELD,
  type ContactErrors,
  type ContactField,
} from '@/domain/contact';
import type { Outcome } from '@/domain/terminal/delivery';
import { CLARITY_MASK, CLARITY_SECRET } from '@/components/ui/clarity/privacy-marks';

import {
  editContact,
  editTrap,
  getContactState,
  getServerContactState,
  restartContact,
  subscribeContact,
  submitContact,
  type ContactState,
} from './contact-store';

const noSubscribe = () => () => {};

/** JavaScript が動き始めたか */
const useReady = () =>
  useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );

const idOf = (field: ContactField) => `contact-${field}`;
const errorIdOf = (field: ContactField) => `${idOf(field)}-error`;

/** 入力欄に共通の、値と、直してほしい理由とのつながり */
const bind = (field: ContactField, { values, errors }: ContactState) => ({
  ...CLARITY_SECRET,
  id: idOf(field),
  name: field,
  value: values[field],
  required: true,
  'aria-invalid': errors[field] !== undefined,
  'aria-describedby': errors[field] ? errorIdOf(field) : undefined,
  onChange: (event: { target: { value: string } }) => editContact(field, event.target.value),
});

function Row(props: { field: ContactField; errors: ContactErrors; children: ReactNode }) {
  const { field, errors, children } = props;
  return (
    <div className="form-row">
      <label htmlFor={idOf(field)}>
        {CONTACT_LABELS[field]}
        <span className="form-required">必須</span>
      </label>
      {children}
      {errors[field] && (
        <p id={errorIdOf(field)} className="form-error">
          {errors[field]}
        </p>
      )}
    </div>
  );
}

type Props = {
  /** フォームのそばに出す、使いみちの一言 */
  children: ReactNode;
  /** 送り始めたときに呼ぶ。件名と、送った結果の約束を渡す */
  onSend: (subject: string, outcome: Promise<Outcome>) => void;
};

/** 問い合わせのフォーム。書きかけと結果は contact-store が持つので、ほかのファイルを開いても残る */
export function ContactForm({ children, onSend }: Props) {
  const state = useSyncExternalStore(subscribeContact, getContactState, getServerContactState);
  const { errors, phase, attempts } = state;
  const ready = useReady();
  const sending = phase === 'sending';

  // 結果が出たら、直す項目か、結果の文へ移す。もう1件書くときは、最初の項目へ移す。
  // タブを開き直しただけのときと、待つ間にほかの所（ターミナルなど）を触っているときは移さない
  const root = useRef<HTMLDivElement>(null);
  const seen = useRef(attempts);
  useEffect(() => {
    if (seen.current === attempts) return;
    seen.current = attempts;
    const active = document.activeElement;
    // Safari はボタンを押してもフォーカスが移らず、外側の箱に付く。外側の箱なら、ほかを触っているとはみなさない
    if (active && !root.current?.contains(active) && !active.contains(root.current)) return;
    const target =
      root.current?.querySelector<HTMLElement>('[aria-invalid="true"]') ??
      root.current?.querySelector<HTMLElement>('.form-result') ??
      root.current?.querySelector<HTMLElement>('input');
    target?.focus();
  }, [attempts]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const subject = CONTACT_SUBJECTS.find(({ value }) => value === state.values.subject);
    const outcome = submitContact();
    if (outcome && subject) onSend(subject.label, outcome);
  };

  if (phase === 'sent') {
    return (
      <div ref={root} {...CLARITY_MASK}>
        <div className="form-result" data-tone="ok" tabIndex={-1} role="status">
          <p>
            <strong>✓ 送信しました。ありがとうございます。</strong>
          </p>
          <p>
            {state.stored
              ? `${REPLY_WITHIN}に、入力いただいたメールアドレスへお返事します。`
              : 'プレビューなので、どこにも届いていません。公開したあとは、ここに「お返事します」と出ます。'}
          </p>
        </div>
        <button type="button" className="form-secondary" onClick={restartContact}>
          もう1件書く
        </button>
      </div>
    );
  }

  return (
    <div ref={root} {...CLARITY_MASK}>
      <form onSubmit={submit} method="post" noValidate className="contact-form" aria-busy={sending}>
        {/* 動き始める前に打った文字は消え、送っている間に直しても入らないので、どちらも触れなくする */}
        <fieldset disabled={!ready || sending} className="form-fields">
          <Row field="name" errors={errors}>
            <input {...bind('name', state)} type="text" autoComplete="name" />
          </Row>
          <Row field="email" errors={errors}>
            <input {...bind('email', state)} type="email" autoComplete="email" />
          </Row>
          <Row field="subject" errors={errors}>
            <select {...bind('subject', state)}>
              {CONTACT_SUBJECTS.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </Row>
          <Row field="message" errors={errors}>
            <textarea {...bind('message', state)} rows={8} />
            <p className="form-count">
              {state.values.message.trim().length} / {MESSAGE_MAX}文字
            </p>
          </Row>
          <div className="form-trap" aria-hidden="true">
            <label htmlFor="contact-trap">この欄は空のままにしてください</label>
            <input
              {...CLARITY_SECRET}
              id="contact-trap"
              name={TRAP_FIELD}
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={state.trap}
              onChange={(event) => editTrap(event.target.value)}
            />
          </div>
        </fieldset>
        {children}
        {(phase === 'failed' || phase === 'unknown') && (
          <div className="form-result" data-tone="error" tabIndex={-1} role="alert">
            <p>
              <strong>
                {phase === 'failed' ? '✗ 送れませんでした' : '? 届いたか確かめられませんでした'}
              </strong>
            </p>
            <p>{state.message}</p>
          </div>
        )}
        <button type="submit" className="form-submit" disabled={!ready || sending}>
          {sending ? '送信中…' : '送信する'}
        </button>
        <noscript>
          <p className="form-error">送信にはJavaScriptが要ります。</p>
        </noscript>
      </form>
    </div>
  );
}
