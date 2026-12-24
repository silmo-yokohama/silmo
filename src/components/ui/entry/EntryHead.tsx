// 仕様: 全体
import type { ReactNode } from "react";

type Props = {
  icon: ReactNode;
  title: string;
  /** 題の下に、線で区切って並べるもの。中身のないものは出さない */
  marks: readonly ReactNode[];
  summary: string;
  /** 要約の下に置くボタン */
  actions?: ReactNode;
};

/** 1件のページの頭。アイコンと、題のまとまりを並べる */
export function EntryHead(props: Props) {
  const { icon, title, marks, summary, actions } = props;
  return (
    <header className="entry-head">
      {icon}
      <div>
        <h1>{title}</h1>
        <ul className="entry-marks">
          {marks.map((mark, index) => mark && <li key={index}>{mark}</li>)}
        </ul>
        <p>{summary}</p>
        {actions}
      </div>
    </header>
  );
}
