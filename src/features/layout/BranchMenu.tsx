"use client";
// 仕様: SCR-play
import { useEffect, useId, useRef, type MouseEvent } from "react";

import { Icon } from "@/components/ui/Icon";
import { filesOnlyOn } from "@/domain/branches";
import type { TerminalData } from "@/domain/terminal/lines";

import { BranchList } from "./BranchList";
import { onHistoryMove } from "./on-history-move";

type Props = {
  data: TerminalData;
  onSwitch: (branch: string) => void;
  onOpen: (file: string) => void;
};

/** ステータスバーのブランチ。押すと、ブランチの一覧と経歴のログを出す */
export function BranchMenu({ data, onSwitch, onOpen }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const { branch } = data;
  const close = () => dialog.current?.close();
  useEffect(() => onHistoryMove(() => dialog.current?.close()), []);
  // 外側を押したら閉じる。外側（背景）を押したことは、ダイアログそのものへのクリックとして届く。
  // 取り違えないように、ダイアログ自身には余白を付けない
  const closeOutside = (event: MouseEvent) => {
    if (event.target === event.currentTarget) close();
  };

  return (
    <>
      <button
        type="button"
        className="status-button -ml-2 flex min-w-0 items-center gap-1"
        aria-haspopup="dialog"
        title="ブランチと経歴"
        onClick={() => dialog.current?.showModal()}
      >
        <Icon name="branch" size={12} className="shrink-0" />
        <span className="sr-only">ブランチ</span>
        <span
          className={`truncate ${filesOnlyOn(branch).length > 0 ? "text-term-error" : ""}`}
        >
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
          <h2 id={titleId} className="branch-heading">
            ブランチ
          </h2>
          <button
            type="button"
            className="icon-button md:size-8"
            aria-label="閉じる"
            onClick={close}
          >
            <Icon name="close" size={16} />
          </button>
        </div>
        <BranchList
          data={data}
          onSwitch={(name) => {
            close();
            onSwitch(name);
          }}
          onOpen={(file) => {
            close();
            onOpen(file);
          }}
        />
      </dialog>
    </>
  );
}
