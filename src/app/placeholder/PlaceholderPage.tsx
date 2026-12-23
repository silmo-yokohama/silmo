// 仕様: SCR-common
import { notFound } from "next/navigation";

import { findByPath, languageOf } from "@/domain/files";
import { FileView } from "@/features/layout/FileView";

import { FILES } from "./files";

/** 題だけの仮のページ。ページの中身ができたら（T5、T8、T11）、本物に替える */
export function PlaceholderPage({ path }: { path: string }) {
  const { file, label } = findByPath(FILES, path) ?? notFound();
  return (
    <FileView source={`# ${label}\n`} language={languageOf(file)}>
      <h1>{label}</h1>
    </FileView>
  );
}
