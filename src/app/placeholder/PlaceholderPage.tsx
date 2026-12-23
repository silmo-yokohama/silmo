// 仕様: SCR-common
import { FileView } from "@/features/layout/FileView";

/** 題だけの仮のページ。お問い合わせは T8、プライバシーポリシーと利用規約は T11 で、本物に替える */
export function PlaceholderPage({ title }: { title: string }) {
  return (
    <FileView source={`# ${title}\n`} language="markdown">
      <h1>{title}</h1>
    </FileView>
  );
}
