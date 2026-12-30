// 仕様: docs/development/quality.md#作業する-ai-の権限
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import { describe, expect, test } from "vitest";

import settings from "../settings.json";
import { refusal } from "./guard-production.mjs";

const blocked = (tool_name: string, tool_input: object = {}) =>
  refusal({ tool_name, tool_input }) !== null;

describe("microCMS", () => {
  /** 触ってよい API を指しているときだけ通す道具 */
  const contentTools = [
    "get_list",
    "get_list_meta",
    "get_content",
    "get_content_meta",
    "get_api_info",
    "create_content_draft",
    "create_content_published",
    "create_contents_bulk_draft",
    "create_contents_bulk_published",
    "update_content",
    "update_content_draft",
    "update_content_draft_only",
    "update_content_published",
    "patch_content",
  ];

  test.each(["careers", "sandboxes", "profile"])(
    "%s は、読むことも、足すことも、直すこともできる",
    (endpoint) => {
      for (const tool of contentTools) {
        expect(blocked(`mcp__microCMS__microcms_${tool}`, { endpoint })).toBe(
          false,
        );
      }
    },
  );

  test.each(contentTools)("%s は、問い合わせを指していたら止める", (tool) => {
    expect(
      blocked(`mcp__microCMS__microcms_${tool}`, { endpoint: "contacts" }),
    ).toBe(true);
  });

  test.each([
    "contacts",
    "Contacts",
    " contacts",
    "/contacts",
    "careers/../contacts",
    "%63ontacts",
    "blogs",
    ["contacts"],
    undefined,
  ])("API の名前が %j なら、読むことも止める", (endpoint) => {
    expect(blocked("mcp__microCMS__microcms_get_list", { endpoint })).toBe(
      true,
    );
  });

  test.each([
    "delete_content",
    "delete_media",
    "patch_content_status",
    "update_content_reservation",
    "create_api",
    "update_api",
    "update_member_roles",
    "get_members",
    "upload_media",
  ])("%s は、触ってよい API を指していても止める", (tool) => {
    expect(
      blocked(`mcp__microCMS__microcms_${tool}`, { endpoint: "careers" }),
    ).toBe(true);
  });

  test("知らない名前の道具は、触ってよい API を指していても止める", () => {
    for (const tool of ["get_list", "delete_content", "microcms_get_all"]) {
      expect(blocked(`mcp__microCMS__${tool}`, { endpoint: "careers" })).toBe(
        true,
      );
    }
  });

  test.each(["get_api_list", "get_media", "get_services"])(
    "%s は、中身を返さない一覧なので、API を指していなくても読める",
    (tool) => {
      expect(blocked(`mcp__microCMS__microcms_${tool}`)).toBe(false);
    },
  );
});

describe("Vercel", () => {
  // コネクタの名前は、つなぎ方で変わる
  const servers = ["Vercel", "claude_ai_Vercel", "plugin_vercel_vercel"];

  test.each(servers)("%s で、公開の状態と記録を読める", (server) => {
    for (const tool of [
      "list_deployments",
      "get_deployment",
      "get_runtime_logs",
      "get_project",
      "search_vercel_documentation",
      "web_fetch_vercel_url",
    ]) {
      expect(blocked(`mcp__${server}__${tool}`)).toBe(false);
    }
  });

  test.each(servers)("%s で、デプロイと設定の変更はできない", (server) => {
    for (const tool of [
      "create_deployment",
      "deploy_to_vercel",
      "request_promote",
      "request_rollback",
      "update_project",
      "delete_sandbox",
      "get_or_create_drive",
      "import-claude-design-from-url",
      "revoke_kms_signing_key",
    ]) {
      expect(blocked(`mcp__${server}__${tool}`)).toBe(true);
    }
  });

  test.each(servers)("%s で、環境変数とトークンの値は読めない", (server) => {
    for (const tool of [
      "get_project_env",
      "get_shared_env_var",
      "filter_project_envs",
      "list_global_config_tokens",
      "list_feature_flag_sdk_keys",
      "get_access_to_vercel_url",
    ]) {
      expect(blocked(`mcp__${server}__${tool}`)).toBe(true);
    }
  });
});

describe("Google Cloud", () => {
  // コネクタの名前は、つなぎ方で変わる
  const tools = [
    "mcp__GCP_CLI_MCP__run_gcloud_command",
    "mcp__Google_Cloud__run_command",
    "mcp__claude_ai_gcloud__run",
  ];

  test.each(tools)("%s で、死活監視の設定を読める", (tool) => {
    for (const command of [
      "gcloud monitoring uptime list-configs --project=example",
      "gcloud monitoring uptime describe silmo-jp --project=example",
      "gcloud monitoring policies list",
      "gcloud monitoring policies describe 1 --project=example",
    ]) {
      expect(blocked(tool, { command })).toBe(false);
    }
  });

  test.each(tools)("%s で、変えることと、ほかを読むことはできない", (tool) => {
    for (const command of [
      "gcloud monitoring uptime create silmo --project=example",
      "gcloud monitoring uptime update silmo-jp --period=1",
      "gcloud monitoring uptime delete silmo-jp --quiet",
      "gcloud monitoring policies delete 1",
      "gcloud monitoring channels list",
      "gcloud projects add-iam-policy-binding example",
      "gcloud projects get-iam-policy example",
      "gcloud secrets versions access latest --secret=x",
      "gcloud monitoring uptime list-configs ; gcloud projects delete example",
      "gcloud monitoring uptime list-configs \ngcloud projects delete example",
      "gcloud monitoring uptime list-configs && gcloud projects delete example",
      "gcloud monitoring uptime list-configs & gcloud projects delete example",
      "gcloud monitoring policies list | sh",
      "gcloud monitoring policies list $(gcloud projects delete example)",
      "gcloud monitoring policies list `gcloud projects delete example`",
      "gcloud monitoring policies list > out.txt",
      "gcloud monitoring policies list < in.txt",
      "gcloud monitoring policies list \\gcloud projects delete example",
      "gcloud monitoring uptime list-configs \rgcloud projects delete example",
      "gcloud monitoring uptime list-configs-x",
      "",
      undefined,
    ]) {
      expect(blocked(tool, { command })).toBe(true);
    }
  });

  test("コマンドを渡さない道具は止める", () => {
    expect(blocked("mcp__GCP_CLI_MCP__run_bq_command")).toBe(true);
    expect(
      blocked("mcp__GCP_CLI_MCP__run_bq_command", { command: "bq rm x" }),
    ).toBe(true);
  });
});

test("ほかのコネクタには関わらない", () => {
  expect(blocked("mcp__Google_Drive__delete_file")).toBe(false);
});

/** settings.json の、本番を守るスクリプトを呼ぶ項目。ほかの仕組みを足して並びが変わっても見つかる */
const guard = settings.hooks.PreToolUse.find(({ hooks }) =>
  hooks.some(({ command }) => command.includes("guard-production.mjs")),
);

test.each([
  "mcp__microCMS__microcms_get_list",
  "mcp__microCMS__microcms_delete_content",
  "mcp__Vercel__create_deployment",
  "mcp__claude_ai_Vercel__get_project_env",
  "mcp__plugin_vercel_vercel__request_promote",
  "mcp__GCP_CLI_MCP__run_gcloud_command",
  // コネクタの名前は、小文字で付けることもある
  "mcp__microcms__microcms_delete_content",
  "mcp__vercel__create_deployment",
  "mcp__gcp_cli_mcp__run_gcloud_command",
])("確かめる仕組みが、%s にもかかる", (tool) => {
  const matcher = guard?.matcher ?? "";
  expect(tool).toMatch(new RegExp(`^(?:${matcher})$`));
});

describe("設定に書いたコマンド", () => {
  /** settings.json のコマンドを、Claude Code と同じように動かす。終わりの番号が 2 なら、呼び出しが止まる */
  const run = (input: string) =>
    spawnSync(
      "sh",
      [
        "-c",
        guard?.hooks.find(({ command }) =>
          command.includes("guard-production.mjs"),
        )?.command ?? "",
      ],
      {
        input,
        encoding: "utf8",
        env: {
          ...process.env,
          CLAUDE_PROJECT_DIR: fileURLToPath(new URL("../..", import.meta.url)),
        },
      },
    );

  test("止める呼び出しは、理由を出して 2 で終わる", () => {
    const { status, stderr } = run(
      '{"tool_name":"mcp__microCMS__microcms_get_list","tool_input":{"endpoint":"contacts"}}',
    );
    expect(status).toBe(2);
    expect(stderr).toContain("問い合わせ");
  });

  test("通す呼び出しは、0 で終わる", () => {
    const { status } = run(
      '{"tool_name":"mcp__microCMS__microcms_get_list","tool_input":{"endpoint":"careers"}}',
    );
    expect(status).toBe(0);
  });

  test.each(["", "null", "{}"])(
    "渡されたものが %j で確かめられないときは、通さずに止める",
    (input) => {
      expect(run(input).status).toBe(2);
    },
  );
});
