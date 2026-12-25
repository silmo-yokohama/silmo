// 仕様: 全体
import { highlight, markText, type CodeLanguage } from "./highlight";

/** 行に出す問題。`text` は、その行の中で波線を引く所 */
type CodeProblem = {
  level: "error" | "warning";
  line: number;
  text: string;
  message: string;
  rule: string;
};

const LEVEL_NAMES = { error: "エラー", warning: "警告" };

type Props = {
  source: string;
  language: CodeLanguage;
  /** 1行に1つまで */
  problems?: readonly CodeProblem[] | undefined;
};

/** 行番号つきで色分けしたソース。長い行は折り返す。行番号は CSS で描くので、写し取っても混ざらない */
export function CodeView({ source, language, problems = [] }: Props) {
  return (
    <pre className="code-view">
      <code>
        {highlight(source, language).map((tokens, index) => {
          const problem = problems.find(({ line }) => line === index + 1);
          return (
            <span
              key={index}
              className="code-line"
              data-problem={problem?.level}
            >
              <span
                aria-hidden="true"
                className="code-number"
                data-line={index + 1}
              />
              <span className="code-text">
                {markText(tokens, problem?.text ?? "").map(
                  ({ kind, text, marked }, i) => (
                    <span
                      key={i}
                      className={`tok-${kind}`}
                      data-marked={marked || undefined}
                    >
                      {text}
                    </span>
                  ),
                )}
                {problem && (
                  <span className="code-problem">
                    <span className="sr-only">
                      {LEVEL_NAMES[problem.level]}:{" "}
                    </span>
                    {problem.message} {problem.rule}
                    {/* 外に置くと、スマホで文の下に空の行ができる */}
                    {"\n"}
                  </span>
                )}
                {!problem && "\n"}
              </span>
            </span>
          );
        })}
      </code>
    </pre>
  );
}
