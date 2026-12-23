"use client";
// 仕様: SCR-contact, SCR-legal
// 設計: ARC-guards
import {
  useEffect,
  useRef,
  useSyncExternalStore,
  type FormEvent,
  type ReactNode,
} from "react";

import { CLARITY_MASK, CLARITY_SECRET } from "@/components/ui/clarity-marks";
import { Markdown } from "@/components/ui/markdown/Markdown";
import {
  CONTACT_LABELS,
  CONTACT_SUBJECTS,
  CONTACT_USE,
  FAILURE_TITLES,
  MESSAGE_MAX,
  messageLength,
  REPLY_WITHIN,
  TRAP_FIELD,
  type ContactErrors,
  type ContactField,
} from "@/domain/contact";
import { toHref } from "@/domain/files";
import type { Outcome } from "@/domain/terminal/delivery";

import {
  editContact,
  editTrap,
  getContactState,
  getServerContactState,
  restartContact,
  subscribeContact,
  submitContact,
  type ContactState,
} from "./contact-store";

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

const COUNT_ID = "contact-count";

/** 入力欄に共通の、値と、直してほしい理由とのつながり。`note` は、欄に添える文の ID */
const bind = (
  field: ContactField,
  { values, errors }: ContactState,
  note?: string,
) => ({
  ...CLARITY_SECRET,
  id: idOf(field),
  name: field,
  value: values[field],
  required: true,
  "aria-invalid": errors[field] !== undefined,
  "aria-describedby":
    [errors[field] && errorIdOf(field), note].filter(Boolean).join(" ") ||
    undefined,
  onChange: (event: { target: { value: string } }) =>
    editContact(field, event.target.value),
});

function Row(props: {
  field: ContactField;
  errors: ContactErrors;
  children: ReactNode;
}) {
  const { field, errors, children } = props;
  return (
    <div className="contact-row">
      <label htmlFor={idOf(field)}>
        {CONTACT_LABELS[field]}
        <span className="contact-required">必須</span>
      </label>
      {children}
      {errors[field] && (
        <p id={errorIdOf(field)} className="contact-error">
          {errors[field]}
        </p>
      )}
    </div>
  );
}

type Props = {
  /** 送り始めたときに呼ぶ。件名と、送った結果の約束を渡す */
  onSend: (subject: string, outcome: Promise<Outcome>) => void;
};

/** 問い合わせのフォーム。書きかけと結果は contact-store が持つので、ほかのファイルを開いても残る */
export function ContactForm({ onSend }: Props) {
  const state = useSyncExternalStore(
    subscribeContact,
    getContactState,
    getServerContactState,
  );
  const { errors, phase, attempts } = state;
  const ready = useReady();
  const sending = phase === "sending";

  // 結果が出たら、直す項目か、結果の文へ移す。もう1件書くときは、最初の項目へ移す。
  // タブを開き直しただけのときと、待つ間にほかの所（ターミナルなど）を触っているときは移さない
  const root = useRef<HTMLDivElement>(null);
  const seen = useRef(attempts);
  useEffect(() => {
    if (seen.current === attempts) return;
    seen.current = attempts;
    const active = document.activeElement;
    // Safari はボタンを押してもフォーカスが移らず、外側の箱に付く。外側の箱なら、ほかを触っているとはみなさない
    if (
      active &&
      !root.current?.contains(active) &&
      !active.contains(root.current)
    )
      return;
    const target =
      root.current?.querySelector<HTMLElement>('[aria-invalid="true"]') ??
      root.current?.querySelector<HTMLElement>(".contact-result") ??
      root.current?.querySelector<HTMLElement>("input");
    if (!target) return;
    // 任せると、低い画面で、項目の名前や見出しが上に隠れることがある。先頭をそろえて見せる
    target.focus({ preventScroll: true });
    const block = target.closest(".contact-row") ?? target;
    block.scrollIntoView({ block: "start" });
  }, [attempts]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const subject = CONTACT_SUBJECTS.find(
      ({ value }) => value === state.values.subject,
    );
    const outcome = submitContact();
    if (outcome && subject) onSend(subject.label, outcome);
  };

  if (phase === "sent") {
    return (
      // 「もう1件書く」で同じ箱を使い回すので、ここでも印を外さない
      <div ref={root} {...CLARITY_MASK}>
        <div
          className="contact-result"
          data-tone="ok"
          tabIndex={-1}
          role="status"
        >
          <p>
            <strong>✓ 送信しました。ありがとうございます。</strong>
          </p>
          <p>
            {state.stored
              ? `${REPLY_WITHIN}に、入力いただいたメールアドレスへお返事します。`
              : "プレビューなので、どこにも届いていません。公開したあとは、ここに「お返事します」と出ます。"}
          </p>
        </div>
        <button
          type="button"
          className="contact-restart"
          onClick={restartContact}
        >
          もう1件書く
        </button>
      </div>
    );
  }

  return (
    <div ref={root} {...CLARITY_MASK}>
      <form
        onSubmit={submit}
        method="post"
        noValidate
        className="contact-form"
        aria-busy={sending}
      >
        <noscript>
          <p className="contact-error mb-5">送信にはJavaScriptが要ります。</p>
        </noscript>
        {/* 動き始める前に打った文字は消え、送っている間に直しても入らないので、どちらも触れなくする */}
        <fieldset disabled={!ready || sending} className="contact-fields">
          <Row field="name" errors={errors}>
            <input {...bind("name", state)} type="text" autoComplete="name" />
          </Row>
          <Row field="email" errors={errors}>
            <input
              {...bind("email", state)}
              type="email"
              autoComplete="email"
            />
          </Row>
          <Row field="subject" errors={errors}>
            <select {...bind("subject", state)}>
              {CONTACT_SUBJECTS.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </Row>
          <Row field="message" errors={errors}>
            <textarea {...bind("message", state, COUNT_ID)} rows={8} />
            <p id={COUNT_ID} className="contact-count">
              {messageLength(state.values.message)} / {MESSAGE_MAX}文字
            </p>
          </Row>
          <div className="contact-trap" aria-hidden="true">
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
        <Markdown source={CONTACT_USE} toHref={toHref} />
        {(phase === "failed" || phase === "unknown") && (
          <div
            className="contact-result"
            data-tone="error"
            tabIndex={-1}
            role="alert"
          >
            <p>
              <strong>{FAILURE_TITLES[phase]} </strong>
            </p>
            <p>{state.message}</p>
          </div>
        )}
        <button
          type="submit"
          className="contact-submit"
          disabled={!ready || sending}
        >
          {sending ? "送信中…" : "送信する"}
        </button>
      </form>
    </div>
  );
}
