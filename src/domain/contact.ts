// 仕様: SCR-contact
import { baseName, FILES } from "./files";
import { field } from "./yaml";

/** 件名の選択肢。`value` は microCMS に入れる値 */
export const CONTACT_SUBJECTS = [
  { value: "general", label: "一般的なお問い合わせ" },
  { value: "consultation", label: "案件のご相談" },
  { value: "estimate", label: "お見積もりのご依頼" },
  { value: "bug", label: "不具合のご報告" },
  { value: "other", label: "その他" },
] as const;

export type ContactSubject = (typeof CONTACT_SUBJECTS)[number]["value"];

/** フォームの項目。並びは画面と同じ */
export const CONTACT_FIELDS = ["name", "email", "subject", "message"] as const;
export type ContactField = (typeof CONTACT_FIELDS)[number];

/** 画面で打った文字のまま */
export type ContactValues = Record<ContactField, string>;
export type ContactErrors = Partial<Record<ContactField, string>>;

/** 確かめ終わった問い合わせ。前後の空白は落としてある */
export type Contact = Omit<ContactValues, "subject"> & {
  subject: ContactSubject;
};

export const CONTACT_LABELS: ContactValues = {
  name: "お名前",
  email: "メールアドレス",
  subject: "件名",
  message: "メッセージ",
};

export const NAME_MAX = 100;
export const MESSAGE_MIN = 10;
export const MESSAGE_MAX = 5000;
/** 文字の数。前後の空白は数えない。Unicode の符号の数で数える。`length` だと、絵文字が2文字になる。確かめるときと、画面に出すときの両方で使う */
export const countLetters = (text: string): number => [...text.trim()].length;
/** メールの決まりで、住所に使える長さの上限 */
const EMAIL_MAX = 254;

/**
 * 人には見えない隠し項目の名前。何か入っていたら自動送信とみなす。
 * 名前や住所のような言葉にすると、ブラウザの自動入力が埋めてしまい、人が送れなくなる
 */
export const TRAP_FIELD = "memo";

/**
 * ボットの判定の段階。有料の判定に切り替わらないように、無料の段階を名指しする。
 * 画面とサーバーで違うと、判定が通らない
 */
export const BOT_CHECK_LEVEL = "basic";

export const EMPTY_CONTACT: ContactValues = {
  name: "",
  email: "",
  subject: "general",
  message: "",
};

/** HTML の決まりにあるメールアドレスの形に、「ドメインに点がある」を足したもの */
const EMAIL =
  /^[\w.!#$%&'*+/=?^`{|}~-]+@[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?(?:\.[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?)+$/i;

/** ひらがなかカタカナがあれば日本語とみなす。漢字だけだと、中国語と区別できない */
const JAPANESE = /[\p{Script=Hiragana}\p{Script=Katakana}]/u;

const isSubject = (value: string): value is ContactSubject =>
  CONTACT_SUBJECTS.some((subject) => subject.value === value);

function errorOf(field: ContactField, raw: string): string | undefined {
  const value = raw.trim();
  switch (field) {
    case "name":
      if (!value) return "お名前を入力してください";
      return countLetters(value) > NAME_MAX
        ? `お名前は${NAME_MAX}文字までにしてください`
        : undefined;
    case "email":
      if (!value) return "メールアドレスを入力してください";
      return value.length > EMAIL_MAX || !EMAIL.test(value)
        ? "メールアドレスの形を確かめてください"
        : undefined;
    case "subject":
      return isSubject(value) ? undefined : "件名を選んでください";
    case "message": {
      const length = countLetters(raw);
      if (length < MESSAGE_MIN)
        return `メッセージは${MESSAGE_MIN}文字以上でお願いします`;
      return length > MESSAGE_MAX
        ? `メッセージは${MESSAGE_MAX}文字までにしてください（今は${length}文字）`
        : undefined;
    }
  }
}

/** 直してほしい項目と、その理由。全部よければ空 */
export function checkContact(values: ContactValues): ContactErrors {
  const errors: ContactErrors = {};
  for (const field of CONTACT_FIELDS) {
    const error = errorOf(field, values[field]);
    if (error) errors[field] = error;
  }
  return errors;
}

export type ContactRequest =
  | { type: "valid"; contact: Contact }
  | { type: "invalid"; errors: ContactErrors }
  | { type: "trapped" }
  /** メッセージに日本語がない。受け付けない */
  | { type: "foreign" };

/** 受け取った中身を確かめる。画面を通さずに送られることもあるので、知らない項目は捨て、形も疑う */
export function readContact(body: unknown): ContactRequest {
  const source: Record<string, unknown> =
    typeof body === "object" && body !== null ? { ...body } : {};
  const text = (name: string) => {
    const value = source[name];
    return typeof value === "string" ? value.trim() : "";
  };
  if (source[TRAP_FIELD]) return { type: "trapped" };
  const values: ContactValues = {
    name: text("name"),
    email: text("email"),
    subject: text("subject"),
    message: text("message"),
  };
  const errors = checkContact(values);
  const { subject } = values;
  if (Object.keys(errors).length > 0 || !isSubject(subject))
    return { type: "invalid", errors };
  if (!JAPANESE.test(values.message)) return { type: "foreign" };
  return { type: "valid", contact: { ...values, subject } };
}

/** 送れたと言えないときの見出し。フォームとターミナルの両方に出す */
export const FAILURE_TITLES = {
  failed: "✗ 送れませんでした",
  unknown: "? 届いたか確かめられませんでした",
} as const;

/** 返事までの目安。フォームの前と、送ったあとの両方に出す */
export const REPLY_WITHIN = "通常2営業日以内";

/** フォームの前に置く見出しと案内 */
export const CONTACT_HEAD = `# CONTACT

案件のご相談、お見積もりのご依頼など、お気軽にお問い合わせください。

${REPLY_WITHIN}にお返事します。
`;

/** フォームのそばに出す、使いみちの一言 */
export const CONTACT_USE = `いただいた情報は、内容の確認とお返事に使います。くわしくは[プライバシーポリシー](${baseName(FILES.privacy)})にまとめています。`;

/** CONTACT.md のソース。フォームの項目は、頭の YAML に書く */
export function contactSource(): string {
  const labels = CONTACT_SUBJECTS.map(({ label }) => label);
  const item = (name: ContactField, limits: string) =>
    `  ${name}: { label: ${CONTACT_LABELS[name]}, required: true, ${limits} }`;
  return [
    "---",
    "form:",
    item("name", `max: ${NAME_MAX}`),
    item("email", `max: ${EMAIL_MAX}`),
    item("subject", field("options", labels).join("")),
    item("message", `min: ${MESSAGE_MIN}, max: ${MESSAGE_MAX}`),
    "---",
    "",
    CONTACT_HEAD,
    CONTACT_USE,
    "",
  ].join("\n");
}
