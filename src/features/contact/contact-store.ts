// 仕様: SCR-contact
import {
  checkContact,
  EMPTY_CONTACT,
  TRAP_FIELD,
  type ContactErrors,
  type ContactField,
  type ContactValues,
} from "@/domain/contact";
import type { Outcome } from "@/domain/terminal/delivery";

import { sendContact } from "./send-contact";

export type ContactState = {
  values: ContactValues;
  /** 隠し項目。人は触らないので、いつも空のはず */
  trap: string;
  errors: ContactErrors;
  phase: "editing" | "sending" | "sent" | "failed" | "unknown";
  /** 送れなかった、または届いたか分からない理由 */
  message: string;
  /** 送れたとき、本当に残したか。プレビューでは残さない */
  stored: boolean;
  /** フォームの形が変わった回数。増えたら、フォーカスを移す */
  attempts: number;
};

const INITIAL: ContactState = {
  values: EMPTY_CONTACT,
  trap: "",
  errors: {},
  phase: "editing",
  message: "",
  stored: false,
  attempts: 0,
};

/**
 * 書きかけの問い合わせ。ほかのファイルを開くとフォームは画面から外れるので、部品の外に置いて残す。
 * 個人情報なので、ブラウザの保存領域には書かない。読み直せば消える
 */
let state = INITIAL;
const listeners = new Set<() => void>();

function update(change: Partial<ContactState>) {
  state = { ...state, ...change };
  for (const listener of listeners) listener();
}

export const getContactState = () => state;
export const getServerContactState = () => INITIAL;
export function subscribeContact(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** 1文字打つごとに呼ぶ。理由の出ている項目だけ、直ったかをその場で見る */
export function editContact(field: ContactField, value: string) {
  const values = { ...state.values, [field]: value };
  const errors = { ...state.errors };
  if (errors[field]) {
    const error = checkContact(values)[field];
    if (error) errors[field] = error;
    else delete errors[field];
  }
  update({ values, errors });
}

export const editTrap = (trap: string) => update({ trap });

/** 送る。送り始めたら、結果を待てる約束を返す。直す所があるか、もう送っている途中なら `null` */
export function submitContact(): Promise<Outcome> | null {
  if (state.phase === "sending") return null;
  const errors = checkContact(state.values);
  if (Object.keys(errors).length > 0) {
    update({ errors, phase: "editing", attempts: state.attempts + 1 });
    return null;
  }
  update({ errors: {}, phase: "sending" });
  return send();
}

async function send(): Promise<Outcome> {
  const result = await sendContact({
    ...state.values,
    [TRAP_FIELD]: state.trap,
  });
  const attempts = state.attempts + 1;
  if (result.type === "sent") {
    update({ ...INITIAL, phase: "sent", stored: result.stored, attempts });
    return result.stored ? "sent" : "trial";
  }
  // 隠し項目は見えないので、埋まったままだと人には直せない。断られたら空に戻す
  update({
    phase: result.type,
    trap: "",
    message: result.message,
    errors: result.type === "failed" ? (result.errors ?? {}) : {},
    attempts,
  });
  return result.type;
}

/** 送れたあとに、もう1件書く */
export const restartContact = () =>
  update({ ...INITIAL, attempts: state.attempts + 1 });
