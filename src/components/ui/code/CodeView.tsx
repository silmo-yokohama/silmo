// 仕様: 全体
import { highlight, type CodeLanguage } from "./highlight";

type Props = { source: string; language: CodeLanguage };

/** 行番号つきで色分けしたソース。長い行は折り返す。行番号は CSS で描くので、写し取っても混ざらない */
export function CodeView({ source, language }: Props) {
  return (
    <pre className="code-view">
      <code>
        {highlight(source, language).map((tokens, line) => (
          <span key={line} className="code-line">
            <span
              aria-hidden="true"
              className="code-number"
              data-line={line + 1}
            />
            <span className="code-text">
              {tokens.map(({ kind, text }, i) => (
                <span key={i} className={`tok-${kind}`}>
                  {text}
                </span>
              ))}
              {"\n"}
            </span>
          </span>
        ))}
      </code>
    </pre>
  );
}
