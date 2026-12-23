# 運用の手順

画面の名前は、Vercel、microCMS、Claude、Clarity、UptimeRobot の公式の説明で確かめたもの。違っていたら、この文書を直す。

## 前の版に戻す

- **使うとき:** 公開したあとに、サイトが開かない、問い合わせが送れないなど、すぐに直せない不具合が見つかったとき
- **する人:** 持ち主。3 の PR は AI が作る

1. Vercel で silmo のプロジェクトを開き、「Production Deployment」の枠の「Instant Rollback」を押す
2. 1つ前の版が出るので、日時とコミットを見て「Continue」を押し、「Confirm Rollback」を押す
3. 悪かった変更を取り消す PR を作り、検査と AI レビューを通して main に入れる
4. 1 と同じ枠の「Manage」を押し、3 の版を選んで「Confirm」を押す

- **できたかの確かめ方:** silmo.jp を開いて、不具合が消えている。4 のあとは、main に入れた版がまた自動で公開される
- **うまくいかないとき:**
  - **戻したい版が2つ以上前のとき:** 無料のプランで戻せるのは、1つ前の版だけ。1 と 2 を飛ばし、3 の PR で戻す
  - **main に入れても公開されないとき:** 戻したあとは、4 をするまで自動の公開が止まっている
- **一緒に変わらないもの:** microCMS のデータと、環境変数。環境変数は、その版を組み立てたときの値のまま動く
- **鍵を入れ替えたあと:** 次の版を公開するまでは、1 と 2 を使わず、3 の PR で戻す。1つ前の版は消した鍵を持っているので、戻すと microCMS を読めず、問い合わせも送れない
- **前のサイト（v1.0.x）に戻すとき:** microCMS の古い項目を消したあとは、戻しても経歴が出ない。業務経歴の ID は、元に戻さなくてよい。新しいサイトを一度開いた人のブラウザは転送を覚えているので、前の住所を開けないことがある

## 経歴を足す、直す

- **使うとき:** 持ち主が、業務経歴か個人開発を足したい、直したいと頼んだとき。プロフィール、スキル、学習の記録を直すときも同じ
- **する人:** Claude。中身の OK、選択肢を足すこと、リリースノートの公開は持ち主

誰が何を決めるかは PRC-career（[flows.md](../specs/flows.md)）、項目の意味は [data.md](../design/data.md) にある。

公開の切り替えが済むまでは、次のように読み替える。

- 2 で見せるのは、要約と絵だけ。5 では、絵だけを `feat/rebuild` 宛の PR で足す。7 は飛ばす
- 6 では、古い項目にも入れる（[データの形を変えるとき](../development/workflow.md#データの形を変えるとき)）。項目の名前は、今ある1件をコネクタで読んで合わせる。並び順を決める `order` も入れる
- 公開中の業務経歴の一覧は、10件までしか出ない。11件目を足すと、`order` のいちばん小さい1件が消える。足す前に、持ち主へ伝える
- できたかは、公開中のサイトの `/career` か `/sandbox` で確かめる。前からある件が消えていないかも見る。業務経歴は、出るまでに1日かかることがある。profile は公開中のサイトに出ないので、コネクタで読み直す

1. 持ち主に聞き取り、非公開リポジトリ career-log に詳しい記録を書く
2. 次のものを作り、まとめて持ち主に見せる。この OK を、5 の PR をマージする OK にもする
   - 要約。microCMS の項目ごとに並べる。社名とサービス名は、掲載の許可を得たものだけを書く
   - アイキャッチの絵。業務経歴か個人開発を足すときだけ
   - 更新履歴の文と、新しい版の番号
3. OK をもらったら、同じコンテンツ ID の経歴がもうないかを microCMS のコネクタで見る。あれば、足さずに直す
4. 使った技術や業種が、microCMS の選択肢にあるかを見る。なければ、足す名前を持ち主に知らせ、管理画面で足してもらう
5. 絵、更新履歴の新しい版、`package.json` の版を足す PR を出し、main に入れて公開する。絵の描き方は [アイキャッチの絵を描く](#アイキャッチの絵を描く)、版の決め方は [版とリリースノート](../development/workflow.md#版とリリースノート) にある
6. コネクタで microCMS に入れる
   - 足すとき: コンテンツ ID を付け、必ず入る項目を全部入れる
   - 直すとき: 先に今の中身を読んで控え、変える項目だけを送る
   - `stack`（業務経歴）、`story`、`links`（個人開発）を送るとき: 項目と同じ名前の `fieldId` を付け、中の項目を全部送る。変えた所だけを送ると、ほかの中身を消してしまうおそれがある
   - `skills`、`learning` などの繰り返しを直すとき: 今の行を全部読み、足すか直した形で、全部の行を送る。1行だけを送ると、ほかの行を消してしまうおそれがある。行ごとの `fieldId` は、読んだものをそのまま使う
   - 新しい技術をスキルにも出すとき: profile の `skills` に、`stack` と同じ字で足す
7. リリースノートの下書きを GitHub に作り、持ち主に公開してもらう。本文を作るコマンドと付けるコミットは [版とリリースノート](../development/workflow.md#版とリリースノート)、題の形は [data.md](../design/data.md) の DAT-changelog にある

- **できたかの確かめ方:** 変えたページを2回ずつ開く。1回目は、前の中身か「見つからない」のことがある。2回目に、新しい中身になる
  - 業務経歴と個人開発: 一覧、足したか直した1件、トップ（`/`）
  - プロフィール、スキル、学習の記録: トップ、`/skills.yml`、`/learning`
- **うまくいかないとき:**
  - **2回開いても前の中身のまま:** 1時間待つか、microCMS でもう一度保存する。それでも変わらなければ、Vercel の記録を見る。「careers/{ID} の summary がないか、決まった形ではありません」のように出ていたら、その項目を直す。1件の間違いで、その API の中身が全部、前のまま止まる
  - **コネクタに断られる:** 選択肢と字が違う、`fieldId` がない、権限がない、のどれか。セレクトは、1つでも配列で送る。権限は [Claude 用のキー](#claude-用の-microcms-の-api-キー) と見比べる

## アイキャッチの絵を描く

- **使うとき:** 業務経歴か個人開発を足すとき。絵を直すとき
- **する人:** Claude。描いた絵は、要約と一緒に持ち主が見る

何を描くかは SCR-works（[works.md](../specs/screens/works.md)）、大きさと名前は DAT-eyecatch（[data.md](../design/data.md)）にある。

1. `scripts/eyecatch/pictures.mjs` へ、絵を描く関数を1つ足す。`works/{ID}` か `projects/{ID}` の名前で、最後の `PICTURES` へ並べる。ほかの絵と調子がそろうように、色は `canvas.mjs` にあるものから選ぶ。足りない地の色や陰の色だけは、直に書いてよい
2. `node scripts/draw-eyecatch.mjs works/{ID}` を打つ。`public/images/` に PNG ができる。同じ名前の PNG は上書きするので、持ち主が差し替えた絵の名前は渡さない
3. `src/domain/eyecatch.ts` の、絵のある ID の一覧に足す。`src/domain/career-ids.ts` は前の住所の転送にも使うので、新しい経歴は足さない
4. 客先の画面、ロゴ、商品に見えるものがないかを、大きく広げて見る

- **持ち主が描いた絵に替えるとき:** 1 と 2 の代わりに、DAT-eyecatch の大きさの PNG を、同じ名前で置く
- **自分で作った画面の画像を入れるとき:** `public/images/projects.png` を6倍に広げ、画面の所（左から108、上から30、横552、縦312）に画像を重ねる。出来上がりは、横768、縦432の PNG。広げるときはぼかさない。`src/domain/eyecatch.ts` には、大きさと、点で描いた絵ではないことも書く
- **できたかの確かめ方:** `npm run test` が通る。そのあと、一覧と詳細に絵が出ているかを見る。新しく足すときは、microCMS に中身を入れてから見る
- **うまくいかないとき:** 共通の絵が出たら、3 の ID と、microCMS のコンテンツ ID が違う

## microCMS の控えを取る

- **使うとき:** 月に1回。microCMS の項目を消す前と、中身をまとめて書き換える前
- **する人:** Claude

無料のプランでは、消したり上書きしたりした中身を、前の版に戻せない。取るのは careers、sandboxes、profile の3つ。問い合わせは取らない。

1. コネクタで careers と sandboxes の全部の件と、profile を読む。項目は絞らない。件数は100を指定する。指定しないと、10件しか返らない
2. 読んだままの JSON を、非公開リポジトリ career-log の `microcms-backup/{取った日}/` に置く。日は `2027-01-15` の形、名前は `careers.json`、`sandboxes.json`、`profile.json`。前の控えは消さない
3. 前のサイトの画像の項目が残っている間は、住所だけでなく画像そのものも同じ場所に置く
4. コミットして push する。このリポジトリ（公開）には置かない

- **できたかの確かめ方:** careers と sandboxes の件数が、microCMS の返事にある全部の件数（`totalCount`）と同じになっている。profile に、[data.md](../design/data.md) の必ず入る項目が全部ある。contacts のファイルがない
- **控えから戻すとき:** 戻す件と項目を持ち主に見せ、OK をもらってから、控えの値をコネクタで書く。消えた件は、同じコンテンツ ID で足す。個人開発は公開した順に並ぶので、控えの `publishedAt` も送る
- **うまくいかないとき:** 100件を超えるか、一度に全部を読めない（「Bad Gateway」と出る）ときは、読み始める位置をずらして分けて読む。返事に `totalCount` が出ないときは、分けて読んで、0件になる所まで進める

## アクセス解析と監視を始める

- **使うとき:** 新しいサイトを公開するとき。プロジェクトを作り直して、解析や監視が消えたとき
- **する人:** 持ち主

Vercel の解析と Clarity は、公開の前に設定する。どちらも、設定したあとに組み立てた版から動く。UptimeRobot は、公開してから登録する。先に登録すると、切り替えの途中の一時的な失敗でも知らせが来る。3つとも無料の範囲で使い、カードは登録しない。

### Vercel の解析

1. [Vercel](https://vercel.com/dashboard) で silmo のプロジェクトを開き、左の並びの「Analytics」を押す
2. 上のほうにある「Enable」を押す。プランを選ぶ画面が出たら、無料のもの（Hobby）を選ぶ
3. main に入れて公開する。もう公開したあとなら、左の並びの「Deployments」を押し、本番に出ている版の点3つから「Redeploy」を選び、開いた窓の「Redeploy」を押す

- **できたかの確かめ方:** silmo.jp を開き、ファイルを2つか3つ移る。数分たってから 1 の画面を開くと、「Visitors」と「Page Views」に数が出ている
- **うまくいかないとき:**
  - **数が0のまま:** 広告を止める拡張機能を切ったブラウザか、スマホで開き直す。それでも0なら、2 のあとに組み立てた版が公開されているかを、「Deployments」の日時で見る
  - **コンソールに `Failed to load script from /_vercel/insights/script.js` と出る:** 2 の前に組み立てた版が出ている。3 の Redeploy をする

### Microsoft Clarity

前のサイトで作ったプロジェクトを、そのまま使う。

1. [Clarity](https://clarity.microsoft.com/) にサインインし、silmo.jp のプロジェクトを開く
2. 「Settings」の「Setup」を開き、「Get tracking code」を押す。出てきたコードの最後の行にある `"clarity", "script",` の次の、引用符の中の英数字がプロジェクトの ID。コードは貼らず、ID だけを控える
3. 「Settings」の「Masking」を開き、「Masking mode」が「Balanced」になっているのを見る。「Relaxed」なら「Balanced」に戻す。サイトの印は「Relaxed」でも効くが、二重に守るため
4. Vercel で silmo のプロジェクトを開き、左の並びの「Environment Variables」を押す
5. 一覧に `NEXT_PUBLIC_CLARITY_PROJECT_ID` があれば、点3つから編集を開き、値が 2 の ID と同じで、「Production」が選ばれているのを見る。値が見えない設定になっていたら、2 の ID を入れ直す。一覧になければ、名前に `NEXT_PUBLIC_CLARITY_PROJECT_ID`、値に 2 の ID を入れ、環境は「Production」だけを選んで「Save」を押す
6. main に入れて公開する。もう公開したあとなら、Vercel の解析の 3 と同じように「Redeploy」をする

公開したら、打った文字が送られていないことを、PC の Chrome で1回見る。

1. 広告を止める拡張機能を切って silmo.jp を開く。F12 キー（Mac は Command + Option + I）で開発者ツールを開き、「Console」を選ぶ
2. 次のコードを貼って Enter を押す。貼り付けを止める注意が出たら、`allow pasting` と打って Enter を押してから、もう一度貼る

   ```js
   const send = XMLHttpRequest.prototype.send;
   XMLHttpRequest.prototype.send = function (body) {
     send.call(this, body);
     if (!(body instanceof Uint8Array)) return;
     const unzip = new DecompressionStream("gzip");
     const text = new Response(
       new Blob([body]).stream().pipeThrough(unzip),
     ).text();
     text.then((sent) => {
       const changes = JSON.parse(sent).a.filter(([, type]) => type === 42);
       console.log(
         `打った文字: ${sent.includes("himitsu") ? "NG" : "なし"}`,
         `計算した値: ${changes.some((change) => change[5]) ? "NG" : "なし"}`,
         `欄を変えた記録: ${changes.length}件`,
       );
     });
   };
   ```

3. お問い合わせの「お名前」に `himitsu-test` と打って、Tab キーを押す。送信はしない
4. ターミナルに `himitsu-test` と打って、Enter を押す
5. 歯車を押し、「設定を検索」に `himitsu-test` と打って、Tab キーを押す
6. 10秒ほど待ち、コンソールに出た行を全部見る

- **できたかの確かめ方:** コンソールの行がどれも「打った文字: なし」「計算した値: なし」で、「欄を変えた記録」が1件以上の行もある。「Content Security Policy」の赤いエラーが出ていない。Clarity の「Recordings」に自分の録画が出て、打った文字が点に置き換わっている。録画は、すぐ出ることも、数時間かかることもある
- **うまくいかないとき:**
  - **1行も出ない:** 拡張機能を切ったか、ブラウザの Global Privacy Control がオフかを見る。次に、Vercel に入れた `NEXT_PUBLIC_CLARITY_PROJECT_ID` の値と、公開した版を組み立てた日時を見る
  - **「NG」と出る:** 打った文字が送られている。Vercel の `NEXT_PUBLIC_CLARITY_PROJECT_ID` を消して「Redeploy」をし、Clarity を止める。直してから、もう一度始める
  - **「Content Security Policy」のエラーが出る:** Clarity が、設計書（[ARC-guards](../design/architecture.md)）にない住所を使い始めた。出た住所を Claude に伝える

### UptimeRobot

1. [UptimeRobot](https://uptimerobot.com/) を開き、「Register for Free」から登録する。知らせを受けたいメールアドレスを使う。届いたメールのリンクを押して、登録を済ませる
2. サインインして「+ Add New Monitor」を押す
3. 種類は「HTTP(s)」を選び、見る住所に `https://silmo.jp/` を入れる。「Friendly Name」は自動で入るので、そのままでよい
4. 知らせる先で、メールにチェックが入っているのを見る
5. 見る間隔を5分にする。それより短いものは有料なので選ばない
6. 「Create monitor」を押す

- **できたかの確かめ方:** 監視の画面が「Up」になる。同じ画面の「Test Notification」を押してメールを選ぶと、落ちたときと戻ったときの試しの知らせが、1通ずつメールで届く
- **うまくいかないとき:**
  - **メールが来ない:** 迷惑メールのフォルダを見る。なければ、4 のチェックと、1 の登録のメールのリンクを押したかを見る
  - **サイトは開けるのに「Down」になる:** Vercel の「Firewall」で、UptimeRobot が止められていないかを見る

## 鍵を入れ替える

- **使うとき:** 鍵が外に出た疑いがあるとき。鍵を使う道具やサービスをやめたとき
- **する人:** 持ち主。値は AI に見せず、チャットや PR にも貼らない

どの鍵がどこにあるかは [鍵と変数の置き場所](environments.md#鍵と変数の置き場所) にある。microCMS の API キーは、[無料の枠](environments.md#お金) の2個がサイト用と Claude 用で埋まる。新しいキーを作る前に、1個消して空きを作る。

### サイト用の microCMS の API キー

外に出た疑いがあるときは、1 で Claude 用ではなく、サイト用の古いキーを消す。5 が終わるまで、問い合わせは送れず、経歴も出なくなることがある。2 から 5 までを続けて行う。そのときは 6 と 7 は要らない。

1. microCMS の左の並びの「○個のAPIキー」を押し、Claude 用のキーを消す。サイトを止めずに空きを作るため
2. 「追加」を押して名前を付け、権限を付ける。デフォルト権限は全部外し、「個別権限を追加」で次のものだけにチェックを入れる
   - careers、sandboxes、profile: `GET`
   - contacts: `POST`
   - blogs: `GET`。公開の切り替えが済むまでの間だけ。前のサイトが同じキーで読むため
3. Vercel で silmo のプロジェクトを開き、左の並びの「Environment Variables」を押す
4. `MICROCMS_API_KEY` の右の点3つを押して編集を選び、新しい値に替えて「Save」を押す。本番とプレビューで別の行に分かれていたら、両方を替える
5. 左の並びの「Deployments」を押し、本番に出ている版の点3つから「Redeploy」を選び、開いた窓の「Redeploy」を押す。プレビューは、次の push から新しい値で動く
6. 下の確かめが済んだら、microCMS でサイト用の古いキーを消す
7. 次の節の 2 から、Claude 用のキーを作り直す

- **できたかの確かめ方:** 5 の版が「Ready」になっている。業務経歴の一覧が出る。問い合わせを1件送ると、microCMS に入る
- **うまくいかないとき:** サイト用の古いキーが残っていれば、`MICROCMS_API_KEY` を古い値に戻して、もう一度 5 をする。消したあとなら、2 の権限のチェックと、4 に貼った値を見直す。直したら、もう一度 5 をする。キーを作り直すときは、うまくいかなかった新しいキーを先に消す。持てるのが2個までのため

### Claude 用の microCMS の API キー

1. microCMS の「○個のAPIキー」で、Claude 用の古いキーを消す。サイトには影響しない
2. 「追加」を押し、新しいキーを作る。デフォルト権限は全部外し、「個別権限を追加」で careers と sandboxes に `GET`、`POST`、`PUT`、`PATCH`、profile に `GET` と `PATCH` を付ける。`DELETE` と contacts、マネジメント API は付けない
3. claude.ai の[自分のコネクタ](https://claude.ai/customize/connectors/yours)で、microCMS のコネクタの点3つから「Remove」を選んで消す。キーだけを替えることはできない
4. [コネクタのページ](https://claude.ai/customize/connectors)の「Add」から「Add custom connector」を選び、住所を入れて「Continue」を押す。住所は `https://mcp.microcms.io/mcp/` のあとにサービスの名前をつなげたもの。サービスの名前は、microCMS の管理画面の住所の頭にある
5. 名前を `microCMS` にし、サインインの方法は「API key」、送り方は「Authorization: Bearer」を選ぶ。新しいキーだけを貼って「Add」を押す。`Bearer` は画面が付ける

- **できたかの確かめ方:** Claude に業務経歴の件数を聞くと、答えが返る
- **うまくいかないとき:** 4 の住所と、5 の送り方、2 の権限を見直す。コネクタを直すときも、3 から 5 までをもう一度する

### microCMS の Webhook のシークレット

この手順は、公開の切り替えで新しい Webhook を入れたあとに使う。それまでの公開中のサイトは、別の変数 `REVALIDATION_SECRET` を使う。microCMS の Webhook に付けたヘッダー `X-REVALIDATION-SECRET` の値と、Vercel の値を、同じものに替えて、もう一度デプロイする。

1. 推測できない、長い文字列を作る。パスワード管理の道具で作ったものでよい
2. Vercel の `MICROCMS_WEBHOOK_SECRET` を、サイト用のキーの 3〜5 と同じように替えて、もう一度デプロイする
3. microCMS の careers、sandboxes、profile の、それぞれの「API設定」の「Webhook」を開き、カスタム通知のシークレットを同じ値に替える

- **できたかの確かめ方:** microCMS で経歴を1件保存し直し、その経歴のページを2回開く。1回目は前の中身のままで、2回目に新しい中身が出る
- **うまくいかないとき:** 2 と 3 の間の更新は、署名が合わずに断られる。3 のあとに保存し直すか、1時間待つと出る
