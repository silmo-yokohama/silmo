// 仕様: SCR-notfound
import { TextLink } from "@/components/ui/TextLink";

/** 見つからない画面の中身。ツリーとターミナルは、枠に残っている */
export default function NotFound() {
  return (
    <article className="preview">
      <h1>ファイルが見つかりません</h1>
      <p>
        名前が変わったか、消えたファイルのようです。ツリーから開き直せます。
      </p>
      <p>
        <TextLink href="/">README.md を開く</TextLink>
      </p>
    </article>
  );
}
