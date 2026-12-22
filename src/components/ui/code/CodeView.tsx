// 仕様: 全体
import { highlight, type CodeLanguage } from './highlight';

/** 行番号つきで色分けしたソース。長い行は折り返し、行番号は写し取られないようにする */
export function CodeView({ source, language }: { source: string; language: CodeLanguage }) {
  return (
    <pre className="code-view">
      <code>
        {highlight(source, language).map((tokens, i) => (
          <span key={i} className="code-line">
            <span aria-hidden="true" className="code-number" data-line={i + 1} />
            <span className="code-text">
              {tokens.map((token, j) => (
                <span key={j} className={`tok-${token.kind}`}>
                  {token.text}
                </span>
              ))}
              {'\n'}
            </span>
          </span>
        ))}
      </code>
    </pre>
  );
}
