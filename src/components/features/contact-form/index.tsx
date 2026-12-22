'use client';

import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useContactForm } from '@/hooks/use-contact-form';
import { CONTACT_SUBJECTS } from '@/lib/constants';
import { cn } from '@/lib/utils';

/**
 * お問い合わせフォーム
 * React Hook Form + Zodバリデーション + Honeypotスパム対策
 */
export function ContactForm() {
  const { form, onSubmit, isSubmitting, result } = useContactForm();
  const {
    register,
    formState: { errors },
  } = form;

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* Honeypotフィールド（スパム対策：非表示） */}
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <input type="text" tabIndex={-1} autoComplete="off" {...register('honeypot')} />
      </div>

      {/* お名前 */}
      <Input
        label="お名前 *"
        placeholder="山田 太郎"
        error={errors.name?.message}
        {...register('name')}
      />

      {/* メールアドレス */}
      <Input
        label="メールアドレス *"
        type="email"
        placeholder="example@mail.com"
        error={errors.email?.message}
        {...register('email')}
      />

      {/* 件名 */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="subject" className="font-[family-name:var(--font-pixel)] text-xs text-text-sub">
          件名 *
        </label>
        <select
          id="subject"
          aria-invalid={!!errors.subject}
          aria-describedby={errors.subject ? 'subject-error' : undefined}
          className={cn(
            'rounded-none border-2 bg-bg-secondary px-4 py-2.5 text-text-main outline-none transition-all',
            'focus:border-primary focus:shadow-[0_0_8px_rgba(0,161,151,0.3)]',
            errors.subject ? 'border-red-500' : 'border-text-dark/30',
          )}
          {...register('subject')}
        >
          {CONTACT_SUBJECTS.map((subject) => (
            <option key={subject.value} value={subject.value}>
              {subject.label}
            </option>
          ))}
        </select>
        {errors.subject && (
          <p id="subject-error" className="text-sm text-red-400">
            {errors.subject.message}
          </p>
        )}
      </div>

      {/* メッセージ */}
      <Textarea
        label="メッセージ *"
        placeholder="お問い合わせ内容をご記入ください（10文字以上）"
        error={errors.message?.message}
        {...register('message')}
      />

      {/* 送信結果メッセージ（RPG風） */}
      {result && (
        <div
          className={cn(
            'rounded-none border-2 p-4 text-sm',
            result.success
              ? 'border-primary/50 bg-primary/10 text-primary-light'
              : 'border-red-500/50 bg-red-500/10 text-red-400',
          )}
          role="alert"
        >
          <span className="mr-2 font-[family-name:var(--font-pixel)] text-xs" aria-hidden="true">
            {result.success ? '▶' : '✕'}
          </span>
          {result.message}
        </div>
      )}

      <p className="text-sm text-text-sub">
        いただいた情報の扱いは、
        <Link href="/privacy" className="text-primary-light transition-colors hover:text-accent">
          プライバシーポリシー
        </Link>
        にまとめています。
      </p>

      {/* 送信ボタン */}
      <Button type="submit" variant="primary" size="lg" pixel disabled={isSubmitting}>
        {isSubmitting ? '送信中...' : '送信する'}
      </Button>
    </form>
  );
}
