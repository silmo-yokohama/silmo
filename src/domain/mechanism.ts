// 仕様: SCR-project
// 設計: DAT-mechanism

/** 仕組みの説明の1段。動く順に並べる */
export type Step = { title: string; text: string };

/** 仕組みの説明のある個人開発。`constructor` のような名前を取り違えないように、Map にする */
const MECHANISMS: ReadonlyMap<string, readonly Step[]> = new Map([
  [
    "dev-automation",
    [
      {
        title: "書く前に、共通のガイドラインを読む",
        text: "役割、OKが要る範囲、テスト、文書の書き方などの決まりは、dev-guidelineというリポジトリにまとめています。決まりには1件ずつIDを付けて、強さを必須、標準、推奨の3段階に分けました。Claude Codeは、コードを書く前にここを読みます。",
      },
      {
        title: "PRを出すと、レビューと検査が動く",
        text: "動く場所はGitHub Actionsです。レビューの手順はai-reviewというリポジトリに置き、アプリの側には短い呼び出し口と、そのアプリだけの観点を置いています。",
      },
      {
        title: "担当を分けてレビューし、指摘を疑う",
        text: "まとめ役のClaudeが、変わった所に合わせて、汎用、セキュリティ、パフォーマンス、テスト、リファクタリングの5人の担当に見せます。集まった指摘は反証役が確かめ直し、的外れなものを外します。残った指摘には、当たった決まりのIDが付きます。",
      },
      {
        title: "機械で分かることは、機械で確かめる",
        text: "書式、型、テスト、文章の書き方、ビルドは、AIに頼らずコマンドで確かめます。鍵の混入はgitleaksで探し、要るアプリではLighthouseの点数もPRに出します。",
      },
      {
        title: "直して、マージして、公開する",
        text: "警告が残っていれば「マージ不可」です。Claude Codeが直すと、もう一度レビューが走ります。「マージ可」になって検査も通ればmainに入り、Vercelが公開します。",
      },
      {
        title: "共通の所を直すと、全部のアプリに届く",
        text: "手順や決まりを直すときに触るのは、共通のリポジトリだけです。アプリの側はそのままで、次のレビューから新しいほうが使われます。新しいアプリも、ひな形を写せば同じ仕組みに乗ります。部品の更新はDependabotが毎週PRにして、同じ検査に通します。",
      },
    ],
  ],
]);

/** 個人開発の仕組みの説明。なければ空 */
export const projectMechanism = (id: string): readonly Step[] =>
  MECHANISMS.get(id) ?? [];
