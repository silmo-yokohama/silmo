// 仕様: 全体
import { highlight, splitAt, type CodeLanguage } from './highlight';

/** 行に出す問題。`text` は、その行の中で波線を引く所 */
export type CodeProblem = {
  level: 'error' | 'warning';
  line: number;
  text: string;
  message: string;
  rule: string;
};

type Props = {
  source: string;
  language: CodeLanguage;
  /** 1行に1つまで */
  problems?: readonly CodeProblem[];
};

/** 行番号つきで色分けしたソース。長い行は折り返し、行番号は写し取られないようにする */
export function CodeView({ source, language, problems = [] }: Props) {
  return (
    <pre className="code-view">
      <code>
        {highlight(source, language).map((tokens, i) => {
          const problem = problems.find(({ line }) => line === i + 1);
          return (
            <span key={i} className="code-line" data-problem={problem?.level}>
              <span aria-hidden="true" className="code-number" data-line={i + 1} />
              <span className="code-text">
                {splitAt(tokens, problem?.text ?? '').map((token, j) => (
                  <span
                    key={j}
                    className={`tok-${token.kind} ${token.marked ? 'code-squiggle' : ''}`}
                  >
                    {token.text}
                  </span>
                ))}
                {problem && (
                  <span className="code-problem">
                    <span className="sr-only">
                      {problem.level === 'error' ? 'エラー' : '警告'}:{' '}
                    </span>
                    {problem.message} <span className="opacity-70">{problem.rule}</span>
                    {/* 外に置くと、スマホで文の下に空の行ができる */}
                    {'\n'}
                  </span>
                )}
                {!problem && '\n'}
              </span>
            </span>
          );
        })}
      </code>
    </pre>
  );
}
