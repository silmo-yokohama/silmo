"use client";
// 仕様: SCR-common
import { useState } from "react";

import { RETRY } from "@/domain/failure";

/** 失敗したときの「もう一度試す」。また失敗したら新しいボタンが出るので、押せるのは1回だけにする */
export function RetryButton({ onRetry }: { onRetry: () => void }) {
  const [pressed, setPressed] = useState(false);
  return (
    <button
      type="button"
      className="chip-button my-1"
      aria-disabled={pressed}
      data-used={pressed}
      onClick={() => {
        if (pressed) return;
        setPressed(true);
        onRetry();
      }}
    >
      {RETRY}
    </button>
  );
}
