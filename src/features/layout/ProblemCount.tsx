// 仕様: SCR-play
import { Icon } from "@/components/ui/Icon";

type Props = { errors: number; warnings: number };

/** エラーと警告の数。ふだんは0なので出さない */
export function ProblemCount({ errors, warnings }: Props) {
  if (errors + warnings === 0) return null;
  return (
    <span
      className="flex items-center gap-1"
      title={`エラー${errors}件、警告${warnings}件`}
    >
      <Icon name="error" size={12} />
      <span className="sr-only">エラー</span>
      {errors}
      <Icon name="warning" size={12} className="ml-1" />
      <span className="sr-only">警告</span>
      {warnings}
    </span>
  );
}
