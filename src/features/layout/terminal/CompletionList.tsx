"use client";
// 仕様: SCR-terminal
// 設計: ARC-pages
import { type CSSProperties, useEffect, useId, useRef } from "react";

import type { Completion, CompletionItem } from "@/domain/terminal/completion";

/** 選んでいる候補の `id`。フォーカスは打つ欄に残すので、どれを選んだかを `id` で読み上げに伝える */
export const optionId = (listId: string, index: number) => `${listId}-${index}`;

type Props = {
  id: string;
  completion: Completion;
  /** Tab と矢印で選んでいる候補の番号 */
  picked: number | undefined;
  onChoose: (item: CompletionItem) => void;
};

/** 打つ行のすぐ下に出す候補。見た目は、zsh で Tab を押したときの一覧に合わせる */
export function CompletionList({ id, completion, picked, onChoose }: Props) {
  const { title, word, items, rest } = completion;
  const titleId = useId();
  const width = Math.max(...items.map(({ name }) => name.length));

  const list = useRef<HTMLDivElement>(null);
  const option = useRef<HTMLButtonElement>(null);
  // 並べるものが替わったら、下へ送ってあっても先頭から見せる。`key` で作り直すと、一覧のない瞬間に出力の箱が縮んで上へ動き、遡ったと取り違える
  useEffect(() => {
    if (picked === undefined && list.current) list.current.scrollTop = 0;
  }, [title, word, picked]);
  // 選んだ行を見える所へ送る。長い名前を選んで打つ行が折り返すと、一覧が縮むので、そのときも送り直す
  useEffect(() => {
    if (picked === undefined || !list.current) return;
    const observer = new ResizeObserver(() =>
      option.current?.scrollIntoView({ block: "nearest" }),
    );
    observer.observe(list.current);
    return () => observer.disconnect();
  }, [picked]);

  return (
    <div
      ref={list}
      className="completion"
      style={{ "--name-width": `${width}ch` } as CSSProperties}
      // 打つ欄のフォーカスを外さない。外れると一覧が消えて押せず、スマホではキーボードも閉じる
      onMouseDown={(event) => event.preventDefault()}
    >
      <p id={titleId} className="completion-title">
        -- {title} --
      </p>
      <div id={id} role="listbox" aria-labelledby={titleId}>
        {items.map((item, index) => {
          const { name, note } = item;
          const selected = index === picked;
          return (
            <button
              key={name}
              ref={selected ? option : null}
              id={optionId(id, index)}
              type="button"
              role="option"
              aria-selected={selected}
              // Tab と矢印は、打つ欄で受ける
              tabIndex={-1}
              className="completion-row"
              onClick={({ detail }) => {
                // ダブルクリックの2回目が、入れ替わったあとの候補に当たらないようにする
                if (detail < 2) onChoose(item);
              }}
            >
              <span className="completion-name">
                <b>{name.slice(0, word.length)}</b>
                {name.slice(word.length)}
              </span>
              {note && <span className="completion-note">-- {note}</span>}
            </button>
          );
        })}
      </div>
      {rest > 0 && <p className="text-muted">…あと{rest}件</p>}
    </div>
  );
}
