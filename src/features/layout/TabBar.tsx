'use client';
// 仕様: SCR-common
import Link from 'next/link';
import { useEffect, useRef } from 'react';

import { Icon } from '@/components/ui/Icon';
import { baseName, toHref, type SiteFile } from '@/domain/files';

import { FileBadge } from './FileBadge';

type Props = {
  tabs: SiteFile[];
  current: string;
  onOpenVirtual: (file: string) => void;
  onSelect: () => void;
  onClose: (file: string) => void;
};

/** 開いているファイルのタブ。入りきらないときは横に送る */
export function TabBar({ tabs, current, onOpenVirtual, onSelect, onClose }: Props) {
  const active = useRef<HTMLLIElement>(null);
  // 開いたタブが端に隠れていたら、見える所まで送る
  useEffect(() => {
    active.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [current]);

  return (
    <ul aria-label="開いているファイル" className="tab-bar">
      {tabs.map((tab) => {
        const selected = tab.file === current;
        const shared = {
          className: 'tab-name',
          'aria-current': selected ? ('page' as const) : undefined,
        };
        const content = (
          <>
            <FileBadge file={tab.file} />
            {baseName(tab.file)}
            {/* README.md は3つあるので、フォルダも出して見分ける */}
            {tab.file.endsWith('/README.md') && (
              <span className="text-xs text-muted">{tab.file.split('/')[0]}</span>
            )}
          </>
        );
        return (
          <li
            key={tab.file}
            ref={selected ? active : undefined}
            className="tab"
            data-active={selected}
          >
            {tab.path === null ? (
              <button type="button" onClick={() => onOpenVirtual(tab.file)} {...shared}>
                {content}
              </button>
            ) : (
              <Link href={toHref(tab.path)} scroll={false} onClick={onSelect} {...shared}>
                {content}
              </Link>
            )}
            {/* 最後の1つが README.md なら、閉じても同じものが開くだけなので出さない */}
            {(tabs.length > 1 || tab.file !== 'README.md') && (
              <button
                type="button"
                className="tab-close"
                aria-label={`${tab.file} を閉じる`}
                onClick={() => onClose(tab.file)}
              >
                <Icon name="close" size={14} />
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
