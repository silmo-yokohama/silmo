// 仕様: SCR-notfound
import { TextLink } from "@/components/ui/TextLink";
import { NOT_FOUND } from "@/domain/failure";
import { FILES, toPath } from "@/domain/files";

/** 見つからない画面の中身。左の列とターミナルは、枠に残っている */
export default function NotFound() {
  return (
    <article className="preview">
      <h1>{NOT_FOUND}</h1>
      <p>
        名前が変わったか、消えたファイルのようです。エクスプローラーか拡張機能の一覧から開き直せます。
      </p>
      <p>
        <TextLink href={toPath(FILES.readme)}>{FILES.readme} を開く</TextLink>
      </p>
    </article>
  );
}
