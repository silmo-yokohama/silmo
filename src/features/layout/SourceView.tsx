"use client";
// 仕様: SCR-common, SCR-settings
import type { ComponentProps } from "react";

import { CodeView } from "@/components/ui/code/CodeView";
import { reindentFile } from "@/domain/indent";

import { useSettings } from "./settings/settings-store";

/** 開いているファイルのソース。字下げは、見る人が選んだ幅にそろえる */
export function SourceView(props: ComponentProps<typeof CodeView>) {
  const { indent } = useSettings();
  return <CodeView {...props} source={reindentFile(props, indent)} />;
}
