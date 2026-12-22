'use client';
// 仕様: SCR-play
import { useId, useRef, type MouseEvent } from 'react';

import { Icon } from '@/components/ui/Icon';
import { filesOnlyOn } from '@/domain/branches';
import { changeHash, changeTitle } from '@/domain/changelog';
import { branchNames } from '@/domain/terminal/git';
import type { TerminalData } from '@/domain/terminal/lines';

type Props = {
  data: TerminalData;
  onSwitch: (branch: string) => void;
  onOpen: (file: string) => void;
};

/** ステータスバーのブランチ。押すと、ブランチの一覧と更新履歴を出す */
export function BranchMenu({ data, onSwitch, onOpen }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const { branch, changelog } = data;
  const close = () => dialog.current?.close();
  // 外側を押したら閉じる。外側（背景）を押したことは、ダイアログそのものへのクリックとして届く
  const closeOutside = (event: MouseEvent) => {
    if (event.target === event.currentTarget) close();
  };

  return (
    <>
      <button
        type="button"
        className="status-button -ml-2 flex min-w-0 items-center gap-1"
        aria-haspopup="dialog"
        title="ブランチと更新履歴"
        onClick={() => dialog.current?.showModal()}
      >
        <Icon name="branch" size={12} className="shrink-0" />
        <span className="sr-only">ブランチ</span>
        <span className={`truncate ${filesOnlyOn(branch).length > 0 ? 'text-term-error' : ''}`}>
          {branch}
        </span>
      </button>
      <dialog
        ref={dialog}
        className="branch-dialog"
        aria-labelledby={titleId}
        onClick={closeOutside}
      >
        <div className="flex items-start justify-between">
          <h2 id={titleId}>ブランチ</h2>
          <button
            type="button"
            className="icon-button md:size-8"
            aria-label="閉じる"
            onClick={close}
          >
            <Icon name="close" size={16} />
          </button>
        </div>
        <ul>
          {branchNames(data).map((name) => (
            <li key={name}>
              <button
                type="button"
                className="branch-row"
                aria-current={name === branch ? 'true' : undefined}
                onClick={() => {
                  close();
                  if (name !== branch) onSwitch(name);
                }}
              >
                <Icon name="branch" size={12} className="shrink-0 text-muted" />
                {name}
                {name === branch && <span className="ml-auto text-muted">いまここ</span>}
              </button>
            </li>
          ))}
        </ul>
        <h2>更新履歴</h2>
        <ol>
          {changelog.map((change) => (
            <li key={changeHash(change)}>
              <button
                type="button"
                className="commit-row"
                title={`${change.file} を開く`}
                onClick={() => {
                  close();
                  onOpen(change.file);
                }}
              >
                <span className="font-code text-link">{changeHash(change)}</span>
                <span>{changeTitle(change)}</span>
                <span className="col-start-2 text-muted">{change.date}</span>
              </button>
            </li>
          ))}
        </ol>
      </dialog>
    </>
  );
}
