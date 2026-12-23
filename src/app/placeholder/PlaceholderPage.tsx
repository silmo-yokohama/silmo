// 仕様: SCR-common
import { FileView } from "@/features/layout/FileView";

/** 題だけの仮のページ。お問い合わせのページを、T8 で本物に替える */
export function PlaceholderPage({ title }: { title: string }) {
  return (
    <FileView source={`# ${title}\n`} language="markdown">
      <h1>{title}</h1>
    </FileView>
  );
}
