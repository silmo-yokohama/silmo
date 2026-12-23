"use client";
// 仕様: SCR-play
import { useEffect, useId, useRef, type MouseEvent } from "react";

import { Icon } from "@/components/ui/Icon";
import { filesOnlyOn } from "@/domain/branches";
import { workFile } from "@/domain/files";
import { branchNames, careerLog } from "@/domain/terminal/git";
import type { TerminalData } from "@/domain/terminal/lines";

import { CommitGraph } from "./CommitGraph";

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
  // 戻る・進むで閉じる。住所が変わるのを待つと、同じ住所の履歴へ動いたときに閉じない
  useEffect(() => {
    const listener = () => dialog.current?.close();
    window.addEventListener("popstate", listener);
    return () => window.removeEventListener("popstate", listener);
  }, []);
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
                aria-current={name === branch ? "true" : undefined}
                onClick={() => {
                  close();
                  if (name !== branch) onSwitch(name);
                }}
              >
                <Icon name="branch" size={12} className="shrink-0 text-muted" />
                {name}
                {name === branch && (
                  <span className="ml-auto text-muted">いまここ</span>
                )}
              </button>
            </li>
          ))}
        </ul>
        <h2>経歴</h2>
        <div className="px-4 pb-3">
          <CommitGraph
            rows={careerLog(data)}
            onPick={(id) => {
              close();
              onOpen(workFile(id));
            }}
          />
        </div>
      </dialog>
    </>
  );
}
