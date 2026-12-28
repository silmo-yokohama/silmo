// 仕様: docs/development/quality.md#作業する-ai-の権限
// コネクタの道具が呼ばれる前に動き、本番を変える道具と、秘密や問い合わせを読む道具を止める。
// 止めるものを並べると、道具が増えたときに漏れる。そのため、通すものだけを並べる。
// コネクタに付ける名前は人によって違うので、大文字と小文字を分けずに見る
import { realpathSync } from "node:fs";
import { text } from "node:stream/consumers";
import { fileURLToPath } from "node:url";

/** AI が読み書きしてよい microCMS の API。問い合わせ（contacts）は個人情報なので入れない */
const MICROCMS_APIS = new Set(["careers", "sandboxes", "profile"]);

/** どの API のデータにも触らない microCMS の道具 */
const MICROCMS_GENERAL = /^microcms_get_(?:api_list|media|services)$/;

/** 上の API を指しているときだけ通す microCMS の道具。消す、公開の状態を変える、API や権限を変えるものは入れない */
const MICROCMS_CONTENT =
  /^microcms_(?:get_(?:list|content)(?:_meta)?|get_api_info|create_contents?(?:_bulk)?_(?:draft|published)|update_content(?:_(?:draft|draft_only|published))?|patch_content)$/;

/** 読むだけの Vercel の道具。なければ作る get_or_create_… は、読むだけではないので外す */
const VERCEL_READ =
  /^(?:(?:aggregate|count|find|get|list|search)_(?!or_create_)|open_deployments$|web_fetch_vercel_url$)/;

/** 読むだけでも、環境変数やトークンの値、保護を通り抜ける住所が返る Vercel の道具 */
const VERCEL_SECRET = /_envs?(?:_|$)|token|secret|key|access/;

/** Google Cloud のコネクタ。付ける名前の揺れを拾う */
const GOOGLE_CLOUD = /gcp|gcloud|google[_-]?cloud/;

/** 読むだけの Google Cloud のコマンド。死活監視の設定を見るものだけ。知らせの宛先はメールアドレスが返るので入れない */
const GOOGLE_CLOUD_READ =
  /^gcloud monitoring (?:uptime (?:list-configs|describe)|policies (?:list|describe))(?: [^;&|`$<>\\\n\r]*)?$/;

/**
 * 止める理由。通してよければ null
 * @param {unknown} call Claude Code が渡す、道具の呼び出しの中身
 * @returns {string | null}
 */
export function refusal(call) {
  if (
    typeof call !== "object" ||
    call === null ||
    !("tool_name" in call) ||
    typeof call.tool_name !== "string"
  ) {
    return "呼び出しの形が読めず、確かめられない";
  }
  const name = call.tool_name.toLowerCase();
  const tool = name.slice(name.lastIndexOf("__") + 2);

  // コネクタと道具のどちらかの名前で見分ける。道具の名前の付け方が変わったら、通さずに止まる
  if (name.includes("microcms")) {
    if (MICROCMS_GENERAL.test(tool)) return null;
    if (!MICROCMS_CONTENT.test(tool)) {
      return "microCMS で消すこと、公開の状態を変えること、API や権限を変えることは、この道具ではしない。持ち主の OK をもらってから、docs/operations/environments.md の「サービスの設定を変えるとき」に従う";
    }
    const input = "tool_input" in call ? call.tool_input : null;
    const endpoint =
      typeof input === "object" && input !== null && "endpoint" in input
        ? input.endpoint
        : null;
    return typeof endpoint === "string" && MICROCMS_APIS.has(endpoint)
      ? null
      : "AI が触ってよいのは careers、sandboxes、profile だけ。問い合わせは、持ち主が管理画面で見る";
  }

  if (name.includes("vercel")) {
    return VERCEL_READ.test(tool) && !VERCEL_SECRET.test(tool)
      ? null
      : "この道具では、Vercel を読むことだけをする。デプロイは main へのマージで行う。設定の変更は、持ち主の OK をもらってから docs/operations/environments.md の「サービスの設定を変えるとき」に従う";
  }

  if (GOOGLE_CLOUD.test(name)) {
    const input = "tool_input" in call ? call.tool_input : null;
    const command =
      typeof input === "object" && input !== null && "command" in input
        ? input.command
        : null;
    return typeof command === "string" && GOOGLE_CLOUD_READ.test(command)
      ? null
      : "Google Cloud では、死活監視の設定を読むことだけをする。変えることは、インフラを受け持つ Claude に頼む";
  }
  return null;
}

if (
  process.argv[1] &&
  realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const reason = refusal(JSON.parse(await text(process.stdin)));
  if (reason) {
    console.error(
      `${reason}（止めているものの一覧は docs/development/quality.md）`,
    );
    process.exitCode = 1;
  }
}
