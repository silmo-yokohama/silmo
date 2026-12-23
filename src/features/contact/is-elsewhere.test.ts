// 仕様: SCR-contact
import { expect, test } from "vitest";

import { isElsewhere } from "./is-elsewhere";

/** `inside` を中に持つ、見かけだけの部品。本物と同じで、自分も中に数える */
const part = (...inside: object[]) => {
  const self = {
    contains: (other: object): boolean =>
      other === self || inside.includes(other),
  };
  return self;
};

const button = part();
const form = part(button);
const terminal = part();
const page = part(button, form, terminal);

test("フォームの外を触っている間だけ、ほかの所にいるとみなす", () => {
  expect(isElsewhere(terminal, form)).toBe(true);
  expect(isElsewhere(button, form)).toBe(false);
  expect(isElsewhere(form, form)).toBe(false);
});

test("フォームを囲む箱にいるときと、どこにもいないときは、ほかの所にいるとみなさない", () => {
  expect(isElsewhere(page, form)).toBe(false);
  expect(isElsewhere(null, form)).toBe(false);
});
