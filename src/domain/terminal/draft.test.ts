// 仕様: SCR-terminal
import { describe, expect, test } from "vitest";

import {
  closeDraft,
  pickDraft,
  recallDraft,
  typeDraft,
  typedOf,
} from "./draft";

describe("候補を選ぶ", () => {
  const first = pickDraft(typeDraft("co"), 0, "contact");
  const second = pickDraft(first, 1, "code ");

  test("選んだものを打つ行に入れ、選んでいる間は、選ぶ前の文字で一覧を探す", () => {
    expect(second).toMatchObject({ text: "code ", caret: 5 });
    expect(second.picked?.index).toBe(1);
    expect(typedOf(second)).toBe("co");
  });

  test("文字を打つと選ぶのをやめ、その文字で探す", () => {
    const typed = typeDraft("code R");
    expect(typed.picked).toBeUndefined();
    expect(typedOf(typed)).toBe("code R");
  });

  test("閉じると、選ぶ前の文字に戻る。選んでいなければ、文字とカーソルはそのまま", () => {
    expect(closeDraft(second)).toEqual({ ...typeDraft("co"), closed: true });
    expect(closeDraft(typeDraft("code", 1))).toEqual({
      text: "code",
      caret: 1,
      closed: true,
    });
  });

  test("閉じたあとに、打つか履歴を動くと、また出る", () => {
    const closed = closeDraft(second);
    expect(typeDraft("cod").closed).toBeUndefined();
    expect(recallDraft(closed, ["ls"], -1).closed).toBeUndefined();
  });
});

describe("履歴を動く", () => {
  test("↑ で遡り、↓ で戻りきると打ちかけの文字に戻る", () => {
    const back = recallDraft(typeDraft("cat"), ["ls", "works"], -1);
    expect(back).toMatchObject({ text: "works", caret: 5 });
    expect(recallDraft(back, ["ls", "works"], 1)).toMatchObject({
      text: "cat",
    });
  });

  test("動けなければ、何も変えない", () => {
    const draft = typeDraft("cat", 1);
    expect(recallDraft(draft, [], -1)).toBe(draft);
  });
});
