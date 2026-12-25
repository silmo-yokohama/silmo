// 仕様: SCR-terminal, SCR-settings
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import {
  bootedLines,
  bootSteps,
  openingSteps,
  playSteps,
  pressSteps,
} from "./boot";
import { DATA } from "./fixture";
import type { Step } from "./lines";

const now = new Date("2026-12-22T09:00:00");

describe("起動演出", () => {
  const shown = bootSteps(now).flatMap((step) =>
    "line" in step ? [step.line] : [],
  );

  test("Last login、docker compose up -d、docker compose exec silmo sh の順に見せる", () => {
    expect(shown[0]).toMatchObject({
      text: "Last login: Tue Dec 22 on ttys001",
    });
    expect(
      shown.flatMap((line) => (line.kind === "input" ? [line.text] : [])),
    ).toEqual(["docker compose up -d", "docker compose exec silmo sh"]);
  });

  test("設定でオンのときだけ流す。視差効果を減らす設定のときは、オンでも流さない", () => {
    const frames = (bootAnimation: boolean, reduced: boolean) =>
      openingSteps(now, { bootAnimation, reduced });
    expect(frames(true, false)).toEqual(bootSteps(now));
    expect(frames(false, false)).toEqual([]);
    expect(frames(true, true)).toEqual([]);
  });

  test("済んだあとは、演出で出した行のあとに、ロゴ、自己紹介、ひとこと、使い方を出す", () => {
    const lines = bootedLines(DATA, "ひとこと", now);
    expect(lines.slice(0, shown.length)).toEqual(shown);
    expect(lines.slice(shown.length)).toEqual([
      { kind: "logo" },
      { kind: "text", text: "エンジニア。開発経験は3年。" },
      { kind: "text", text: "ひとこと", tone: "ok" },
      { kind: "text", text: expect.stringContaining("help"), tone: "muted" },
    ]);
  });
});

test.each([
  "ls",
  "docker compose exec silmo sh",
  "code works/a-very-long-id.md",
])("押した %s を、頭から打ったように見せ、最後まで打つ", (command) => {
  const typed = pressSteps(command).map((step) =>
    "typing" in step ? step.typing : "",
  );
  expect(typed.at(-1)).toBe(command);
  for (const text of typed) expect(command.startsWith(text)).toBe(true);
});

describe("流れを進める", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());
  const steps: Step[] = [
    { after: 10, typing: "l" },
    { after: 20, typing: "ls" },
  ];

  test("間を空けて1こまずつ出し、最後に終わりを知らせる", () => {
    const seen: string[] = [];
    const onEnd = vi.fn();
    playSteps(
      steps,
      (step) => "typing" in step && seen.push(step.typing),
      onEnd,
    );
    vi.advanceTimersByTime(10);
    expect(seen).toEqual(["l"]);
    vi.advanceTimersByTime(20);
    expect(seen).toEqual(["l", "ls"]);
    vi.runAllTimers();
    expect(onEnd).toHaveBeenCalledOnce();
  });

  test("途中で止めると、続きも終わりも来ない", () => {
    const onStep = vi.fn();
    const onEnd = vi.fn();
    const stop = playSteps(steps, onStep, onEnd);
    vi.advanceTimersByTime(10);
    stop();
    vi.runAllTimers();
    expect(onStep).toHaveBeenCalledOnce();
    expect(onEnd).not.toHaveBeenCalled();
  });
});
