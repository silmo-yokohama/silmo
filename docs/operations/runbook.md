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

- 2 で見せるのは、要約と、絵や画像だけ。5 では、絵と画像だけを `feat/rebuild` 宛の PR で足す。7 は飛ばす
- 6 では、古い項目にも入れる（[データの形を変えるとき](../development/workflow.md#データの形を変えるとき)）。項目の名前は、今ある1件をコネクタで読んで合わせる。並び順を決める `order` も入れる
- 公開中の業務経歴の一覧は、10件までしか出ない。11件目を足すと、`order` のいちばん小さい1件が消える。足す前に、持ち主へ伝える
- できたかは、公開中のサイトの `/career` か `/sandbox` で確かめる。前からある件が消えていないかも見る。業務経歴は、出るまでに1日かかることがある。profile は公開中のサイトに出ないので、コネクタで読み直す

1. 持ち主に聞き取り、非公開リポジトリ career-log に詳しい記録を書く
2. 次のものを作り、まとめて持ち主に見せる。この OK を、5 の PR をマージする OK にもする
   - 要約。microCMS の項目ごとに並べる。社名とサービス名は、掲載の許可を得たものだけを書く
   - アイキャッチの絵。業務経歴か個人開発を足すときだけ
   - アプリの画面の画像と構成図。個人開発を足すときだけ
   - 更新履歴の文と、新しい版の番号。学習の記録の1件目を足すときは、ページが増えたことも書く
3. OK をもらったら、同じコンテンツ ID の経歴がもうないかを microCMS のコネクタで見る。あれば、足さずに直す
4. 使った技術や業種が、microCMS の選択肢にあるかを見る。なければ、足す名前を持ち主に知らせ、管理画面で足してもらう
5. 絵と画像、更新履歴の新しい版、`package.json` の版を足す PR を出し、main に入れて公開する。絵の描き方は [アイキャッチの絵を描く](#アイキャッチの絵を描く) と [アプリの画面と構成図を足す](#アプリの画面と構成図を足す)、版の決め方は [版とリリースノート](../development/workflow.md#版とリリースノート) にある
6. コネクタで microCMS に入れる
   - 足すとき: コンテンツ ID を付け、必ず入る項目を全部入れる
   - 直すとき: 先に今の中身を読んで控え、変える項目だけを送る
   - `stack`（業務経歴）、`story`、`links`（個人開発）を送るとき: 項目と同じ名前の `fieldId` を付け、中の項目を全部送る。変えた所だけを送ると、ほかの中身を消してしまうおそれがある
   - `skills`、`learning` などの繰り返しを直すとき: 今の行を全部読み、足すか直した形で、全部の行を送る。1行だけを送ると、ほかの行を消してしまうおそれがある。行ごとの `fieldId` は、読んだものをそのまま使う
   - 学習の記録の1件目を足すとき: 隠れていた learning.md が自動で出る
   - 新しい技術をスキルにも出すとき: profile の `skills` に、`stack` と同じ字で足す
7. リリースノートの下書きを GitHub に作り、持ち主に公開してもらう。本文を作るコマンドと付けるコミットは [版とリリースノート](../development/workflow.md#版とリリースノート)、題の形は [data.md](../design/data.md) の DAT-changelog にある

- **できたかの確かめ方:** 変えたページを、2回ずつ再読み込みする。1回目は、前の中身か「見つからない」のことがある。2回目に、新しい中身になる。サイトの中のリンクで開くと、ブラウザが覚えている前の中身になることがある（最長1時間）
  - 業務経歴と個人開発: 一覧、足したか直した1件、トップ（`/`）
  - プロフィール、スキル、学習の記録: トップ、`/skills.yml`、`/learning`（学習の記録が1件もなければ、「見つからない」が正しい）。学習の記録の1件目を足したときは、ツリー、トップの「このサイトの歩き方」、`/agents` に learning.md が増えたかも見る（SCR-learning）
- **うまくいかないとき:**
  - **2回再読み込みしても前の中身のまま:** 1時間待つか、microCMS でもう一度保存する。それでも変わらなければ、Vercel の記録を見る。「careers/{ID} の summary がないか、決まった形ではありません」のように出ていたら、その項目を直す。1件の間違いで、その API の中身が全部、前のまま止まる
  - **コネクタに断られる:** 選択肢と字が違う、`fieldId` がない、権限がない、のどれか。セレクトは、1つでも配列で送る。権限は [Claude 用のキー](#claude-用の-microcms-の-api-キー) と見比べる

## アイキャッチの絵を描く

- **使うとき:** 業務経歴か個人開発を足すとき。絵を直すとき
- **する人:** Claude。描いた絵は、要約と一緒に持ち主が見る

何を描くかは SCR-works（[works.md](../specs/screens/works.md)）、大きさと名前は DAT-eyecatch（[data.md](../design/data.md)）にある。

1. `scripts/eyecatch/pictures.mjs` へ、絵を描く関数を1つ足す。`works/{ID}` か `projects/{ID}` の名前で、最後の `PICTURES` へ並べる。ほかの絵と調子がそろうように、色は `canvas.mjs` にあるものから選ぶ。足りない地の色や陰の色だけは、直に書いてよい
2. `node scripts/draw-eyecatch.mjs works/{ID}` を打つ。`public/images/` に PNG ができる。同じ名前の PNG は上書きするので、持ち主が差し替えた絵の名前は渡さない
3. `src/domain/eyecatch.ts` の、絵のある ID の一覧に足す。`src/domain/career-ids.ts` は前の住所の転送にも使うので、新しい経歴は足さない。アイコンで何の仕事か分かりにくければ、同じファイルに、切り取る所も書く
4. 客先の画面、ロゴ、商品に見えるものがないかを、大きく広げて見る

- **持ち主が描いた絵に替えるとき:** 1 と 2 の代わりに、DAT-eyecatch の大きさの PNG を、同じ名前で置く
- **自分で作った画面の画像を入れるとき:** `public/images/projects.png` を6倍に広げ、画面の所（左から108、上から30、横552、縦312）に画像を重ねる。出来上がりは、横768、縦432の PNG。広げるときはぼかさない。`src/domain/eyecatch.ts` には、大きさと、点で描いた絵ではないことも書く。アイコン用の絵は、`icons/{ID}` の名前で、1 と 2 のとおりに描く
- **できたかの確かめ方:** `npm run test` が通る。そのあと、一覧と詳細に絵が出ているかを見る。新しく足すときは、microCMS に中身を入れてから見る
- **うまくいかないとき:** 共通の絵が出たら、3 の ID と、microCMS のコンテンツ ID が違う

## アプリの画面と構成図を足す

- **使うとき:** 個人開発を足すとき。アプリの画面か作りが変わって、載せたものと合わなくなったとき
- **する人:** Claude。できた画像と図は、文と一緒に持ち主が見る

見え方は SCR-project（[project.md](../specs/screens/project.md)）、置き場所と大きさは DAT-screens と DAT-diagram（[data.md](../design/data.md)）にある。

画面の画像:

1. アプリをスマホの幅（390〜412px）で開き、見せたい画面を3つ選んで撮る。3枚とも同じ大きさにする。ほかの人の文や名前が出る画面は、手元で動かし、見本の中身に替えて撮る
2. `public/images/screens/` に置き、`src/domain/screens.ts` に、並べる順、下に出す言葉、大きさを足す
3. 大きく広げて、個人情報、鍵、ほかの人の文が写っていないかを見る

構成図:

1. アプリのリポジトリの今のコードから、部品とつながりを拾う。説明の文書は古いことがあるので、コードで確かめる
2. `docs/design/diagrams/{ID}.json` に、部品、枠、線を書く。今ある図の JSON と同じ形にする
3. Claude のスキル architecture-diagram で、暗い地の図を描く。「直す:」が出なくなるまで、JSON を直して描き直す
4. 図を開き、線を1本ずつコードと照らす。描いてはいけないものが入っていないかも見る
5. できた PNG を256色に減らして `public/images/diagrams/{ID}.png` に置き、`src/domain/diagram.ts` に ID と大きさを足す

- **できたかの確かめ方:** `npm run test` が通る。そのあと、詳細を PC とスマホの幅で開き、画像と図の字が読めるかを見る
- **うまくいかないとき:**
  - **見出しごと出ない:** 一覧に足した ID と、microCMS のコンテンツ ID が違う
  - **ロゴが取れない:** その会社の公式の絵を使う。それもなければ、線の絵で代えて、持ち主に伝える。似たロゴを自分で描かない

## microCMS の控えを取る

- **使うとき:** 月に1回。microCMS の項目を消す前と、中身をまとめて書き換える前
- **する人:** Claude

無料のプランでは、消したり上書きしたりした中身を、前の版に戻せない。取るのは careers、sandboxes、profile の3つ。問い合わせは、個人情報の置き場所を増やさないために取らない。

1. コネクタで careers と sandboxes の全部の件と、profile を読む。項目は絞らない。件数は100を指定する。指定しないと、10件しか返らない
2. 読んだままの JSON を、非公開リポジトリ career-log の `microcms-backup/{取った日}/` に置く。日は `2027-01-15` の形、名前は `careers.json`、`sandboxes.json`、`profile.json`。前の控えは消さない
3. 前のサイトの画像の項目が残っている間は、住所だけでなく画像そのものも同じ場所に置く
4. コミットして push する。このリポジトリ（公開）には置かない

- **できたかの確かめ方:** careers と sandboxes の件数が、microCMS の返事にある全部の件数（`totalCount`）と同じになっている。profile に、[data.md](../design/data.md) の必ず入る項目が全部ある。contacts のファイルがない
- **控えから戻すとき:** 戻す件と項目を持ち主に見せ、OK をもらってから、控えの値をコネクタで書く。消えた件は、同じコンテンツ ID で足す。個人開発は公開した順に並ぶので、控えの `publishedAt` も送る
- **うまくいかないとき:** 100件を超えるか、一度に全部を読めない（「Bad Gateway」と出る）ときは、読み始める位置をずらして分けて読む。返事に `totalCount` が出ないときは、分けて読んで、0件になる所まで進める

## 問い合わせに対応する

- **使うとき:** 問い合わせのメールが届いたとき
- **する人:** 持ち主。Claude は問い合わせを読まない

対応状況の意味と、誰が何を決めるかは PRC-contact（[flows.md](../specs/flows.md)）にある。

1. [microCMS の管理画面](https://app.microcms.io/) にサインインし、左の並びの「お問い合わせ」（`contacts`）を押して、届いた1件を開く
2. 返事を送るかを決め、「対応状況」を選び直す。すぐに返せないなら「返信待ち」、送らないなら「対応済み」、自動送信や売り込みなら「スパム」にする
3. 「対応日時」に今の日時を入れ、右上の「公開」を押す。もう公開済みなら「更新」と出る
4. 返事は、届いたメールアドレスに、自分のメールから送る。送ったら、2 と 3 をもう一度行い、「対応済み」にする

- **できたかの確かめ方:** 一覧に、対応状況が「未対応」と「返信待ち」の問い合わせがない
- **うまくいかないとき:** メールが届いたのに一覧にないときは、並び順と絞り込みを外して探す

## 問い合わせの回数の制限を置く

- **使うとき:** 新しいサイトを公開するとき。Vercel のプロジェクトを作り直したとき
- **する人:** 持ち主

回数は SCR-contact（[contact.md](../specs/screens/contact.md)）の「スパム」にある。無料のプランで置けるのは1本だけ。

1. [Vercel](https://vercel.com/dashboard) で silmo のプロジェクトを開き、左の並びの「Firewall」を押す
2. 右上の「Configure」を押し、「+ New Rule」を押す
3. 名前に `contact` と入れる。「If」の条件は「Request Path」「Equals」を選び、`/api/contact` と入れる
4. 「Then」は「Rate Limit」を選ぶ。料金の説明が出たら、読んで「Continue」を押す。無料のプランでは請求は来ない
5. 方式は「Fixed Window」、「Time Window」は 10 分（600秒）、「Request Limit」は 10、数える相手は「IP」にする。超えたときの動きは、はじめから選ばれている「Too Many Requests (429)」のままにする
6. 「Save Rule」を押す。右上に出る「Review Changes」を押し、中身を見て「Publish」を押す

- **できたかの確かめ方:** Claude に頼む。中身が空の要求を続けて送り、11回目が 429 で断られるのを見る。空の要求は断られるので、問い合わせは残らない
- **うまくいかないとき:** 「+ New Rule」を押せなければ、前に作った決まりが残っている。それを開いて、3 からの形に直す

## main の守りを置く

- **使うとき:** 新しいサイトを公開するとき。main へ入れるより先に置く
- **する人:** 持ち主

main に入ったものは、そのまま silmo.jp に出る。検査が通っていないものと、AI レビューが動いている途中か失敗したものを、GitHub の側で断る。レビューの結果が「マージ可」かどうかまでは、GitHub は見ない。公開リポジトリなので無料。非公開にすると、今のプランでは効かなくなる。

1. GitHub で silmo のリポジトリを開き、「Settings」を押す
2. 左の並びの「Rulesets」を押す。もう一度「Rulesets」が出たら、それも押す
3. 「New ruleset」を押し、「New branch ruleset」を選ぶ
4. 「Ruleset name」に `main` と入れ、「Enforcement status」を「Active」にする。「Bypass list」は空のままにする
5. 「Target branches」の「Add target」を押し、「Include by pattern」を選んで `main` と入れる。「Include default branch」だけにすると、既定のブランチを変えたときに main が守りから外れる
6. 下の決まりのうち、次の4つにチェックを入れる
   - 「Restrict deletions」（はじめから入っている）
   - 「Require a pull request before merging」。「Required approvals」は 0 のままにする。1人で使うので、1 にすると自分の PR をマージできなくなる
   - 「Require status checks to pass」。「Add checks」を押し、`check`、`secrets`、`review / review` の3つを1つずつ探して足す。どれも、出どころを「GitHub Actions」にする。決めないと、同じ名前の印をほかから付けても通る
   - 「Block force pushes」（はじめから入っている）
7. 一番下の「Create」を押す

- **できたかの確かめ方:**
  - 持ち主が画面で、対象が `main` の名前で決まっているのを見る
  - 残りは Claude に頼む。`gh api repos/silmo-yokohama/silmo/rules/branches/main` で、上の4つがあるのを見る。`required_status_checks` の3つの検査に `integration_id` があり、数が GitHub Actions のもの（15368）になっているのも見る。無ければ、出どころが決まっていない
- **知っておくこと:** Dependabot が作り直した PR では、AI レビューが動かないのに、合格と同じ扱いになる。マージの前に、最新のコミットへのレビューが付いているかを見る（共通の FLOW-11）
- **うまくいかないとき:** 3つの検査が探しても出なければ、main 宛の PR で一度動かしてから足す。検査が壊れて急ぎの直しを入れられないときは、「Require status checks to pass」のチェックだけを外して保存し、済んだら戻す。ほかの決まりは外さない。この操作は持ち主がする

## 開かれすぎたときに止める

- **使うとき:** Vercel から使用量の知らせが来たとき。人とは思えない数で開かれ続けているとき
- **する人:** 持ち主

どちらのやり方も無料。1 で済めば、2 はしない。

1. 開いてくる相手が決まっているとき
   1. Vercel で silmo のプロジェクトを開き、左の並びの「Firewall」を押して、開いた数の多い IP アドレスを控える
   2. 「Configure」を押し、「IP Blocking」の「+ Add IP」を押す。控えたアドレスを「IP Address Or CIDR」に、`silmo.jp` を「Host」に入れ、「Add IP Block Rule」を押す
   3. 「Review Changes」を押し、「Publish」を押す
2. 相手がばらばらのとき
   1. 「Firewall」の画面の右上の点3つを押し、「Enable Attack Mode」を選ぶ
   2. 「Enable for 1 Hour」を押す。続くようなら、横の矢印から6時間か24時間を選ぶ。時間が来ると自動で切れる

- **できたかの確かめ方:** 「Firewall」の画面で、通した数が減っている。自分のブラウザで silmo.jp が開ける
- **知っておくこと:** Attack Mode の間は、見る人に数秒の確かめの画面が出る。検索エンジンと microCMS の知らせは、そのまま通る
- **うまくいかないとき:** 枠を使い切って止まったら、使えるようになるまで待つか、有料のプランにする（[お金](environments.md#お金)）

## アクセス解析と監視を始める

- **使うとき:** 新しいサイトを公開するとき。Vercel や Clarity のプロジェクトを作り直して、解析が止まったとき
- **する人:** 持ち主。main に入れて公開するところだけは Claude

3つに分けて、上から順に行う。どれも無料の範囲で使い、カードは登録しない。

### 公開の前に、解析の設定をする

設定は、このあとに組み立てた版から効く。公開より先に、6 までを済ませる。

1. [Vercel](https://vercel.com/dashboard) で silmo のプロジェクトを開き、左の並びの「Analytics」を押す
2. 上のほうにある「Enable」を押す。プランを選ぶ画面が出たら、無料のもの（Hobby）を選ぶ
3. [Clarity](https://clarity.microsoft.com/) にサインインし、silmo.jp のプロジェクトを開く。前のサイトで作ったものを、そのまま使う
4. 「Settings」の「Setup」を開き、「Get tracking code」を押す。出てきたコードの終わりのほうに `"clarity", "script", "英数字"` という並びがある。この「英数字」の所がプロジェクトの ID なので、控える。コードは、どこにも貼らない
5. 「Settings」の「Masking」を開き、「Masking mode」が「Balanced」になっているのを見る。「Relaxed」なら「Balanced」に戻す
6. Vercel に戻り、左の並びの「Environment Variables」を押して、一覧に `NEXT_PUBLIC_CLARITY_PROJECT_ID` があるかを見る
   - ある: 右の点3つを押して編集を選ぶ。環境に「Production」が入っていて、値が 4 の ID と同じなら、そのまま閉じる。違うか、値が見えなければ、4 の ID を入れて「Save」を押す
   - ない: 名前に `NEXT_PUBLIC_CLARITY_PROJECT_ID`、値に 4 の ID を入れる。環境は「Production」だけを選び、「Save」を押す
7. 設定が済んだことを Claude に伝える。新しい版を公開すると動き始める。もう公開したあとなら、[もう一度デプロイする](#もう一度デプロイする)

- **できたかの確かめ方:** 次の「公開のあとに、解析を確かめる」で見る
- **うまくいかないとき:** 「Enable」がなければ、もうオンになっている。Clarity に silmo.jp のプロジェクトが見つからなければ、前のサイトを作ったときのアカウントでサインインしているかを見る

### 公開のあとに、解析を確かめる

PC の Chrome で行う。広告を止める拡張機能は切っておく。

1. silmo.jp を開く。F12 キー（Mac は Command + Option + I）を押して開発者ツールを開き、「Console」を選ぶ
2. 次のコードを貼って Enter を押す。貼り付けを止める注意が出たら、`allow pasting` と打って Enter を押してから、もう一度貼る。Clarity に送る中身を、送るたびに調べて1行で出すもの（2026-12-24 に、Clarity のプログラムの 0.8.78 で確かめた）

   ```js
   let total = 0;
   const check = async (body) => {
     // ふだんは gzip で縮めて送り、送り直すときは文字列のまま送る
     const text =
       typeof body === "string"
         ? body
         : await new Response(
             new Blob([body])
               .stream()
               .pipeThrough(new DecompressionStream("gzip")),
           ).text();
     // 42番は「欄の中身が変わった」という記録。その6つ目が、文字から計算した値
     const changes = JSON.parse(text).a.filter(([, type]) => type === 42);
     total += changes.length;
     console.log(
       `打った文字: ${text.includes("himitsu") ? "NG" : "なし"}`,
       `計算した値: ${changes.some((change) => change[5]) ? "NG" : "なし"}`,
       `欄を変えた記録: 合計${total}件`,
     );
   };
   const { open, send } = XMLHttpRequest.prototype;
   XMLHttpRequest.prototype.open = function (method, url, ...rest) {
     this.toClarity = new URL(url, location).host.endsWith(".clarity.ms");
     open.call(this, method, url, ...rest);
   };
   XMLHttpRequest.prototype.send = function (body) {
     send.call(this, body);
     if (body && this.toClarity)
       check(body).catch(() => console.log("読めない記録: NG"));
   };
   ```

3. 左の並びからお問い合わせを開き、「お名前」に `himitsu-test` と打って、Tab キーを押す。送信はしない
4. ターミナルに `clear` と打って Enter を押す。続けて `himitsu-test` と打って Enter を押す
5. ターミナルに出た行の上でマウスのボタンを押し、押したまま、打つ行の下に出ている候補まで動かして離す
6. ターミナルに、もう一度 `himitsu-test` と打つ。Enter は押さずに、上の本文の空いた所を押す
7. 左下の歯車を押し、「設定を検索」に `himitsu-test` と打って、Tab キーを押す
8. 40秒待ち、コンソールに出た行を全部見る
9. Clarity で silmo.jp のプロジェクトを開き、「Recordings」を押して、自分の録画を再生する
10. Vercel の「Analytics」を開く

- **できたかの確かめ方:** 次の4つがそろっている
  - コンソールの行が、どれも「打った文字: なし」「計算した値: なし」で、最後の行の「欄を変えた記録」が合計3件以上
  - コンソールに「Content Security Policy」と書かれた赤いエラーがない
  - Clarity の録画で、打った文字が点に置き換わっている。録画は、すぐ出ることも、数時間かかることもある
  - Vercel の「Visitors」と「Page Views」に数が出ている
- **うまくいかないとき:**
  - **コンソールに1行も出ない:** ブラウザの Global Privacy Control がオンなら切る。オフなら、`NEXT_PUBLIC_CLARITY_PROJECT_ID` を入れたあとに組み立てた版が公開されているかを、Vercel の「Deployments」の日時で見る。前の版なら、[もう一度デプロイする](#もう一度デプロイする)
  - **「NG」と出る:** Vercel の「Environment Variables」で `NEXT_PUBLIC_CLARITY_PROJECT_ID` を消し、[もう一度デプロイする](#もう一度デプロイする)。Clarity が止まるので、出た行を Claude に渡して直してもらう。直ったら、前の節の 6 からやり直す
  - **合計が3件に足りない:** ページを読み直し、2 からやり直す
  - **「Content Security Policy」のエラーが出る:** Clarity が、設計書（[ARC-guards](../design/architecture.md)）にない住所を使い始めた。エラーの文を Claude に渡す
  - **Vercel の数が0のままか、`Failed to load script from /_vercel/insights/script.js` と出る:** 「Enable」より前の版が出ている。[もう一度デプロイする](#もう一度デプロイする)

### 公開のあとに、死活監視を登録する

公開の前に登録すると、切り替えの途中の一時的な失敗でも知らせが来る。

1. [UptimeRobot](https://uptimerobot.com/) を開き、「Register for Free」から登録する。知らせを受けたいメールアドレスを使う。確かめのメールが届いたら、中のリンクを押す
2. サインインして「+ Add New Monitor」を押す
3. 種類は「HTTP(s)」を選び、見る住所に `https://silmo.jp/` を入れる。「Friendly Name」は自動で入るので、そのままでよい
4. 知らせる先で、メールにチェックが入っているのを見る
5. 見る間隔を5分にする。それより短いものは有料なので選ばない
6. 「Create monitor」を押す
7. 作った監視の画面で「Test Notification」を押し、送り先にメールを選ぶ

- **できたかの確かめ方:** 監視の画面が「Up」になる。試しの知らせが、落ちたときの分と戻ったときの分の2通、メールで届く
- **うまくいかないとき:**
  - **メールが来ない:** 迷惑メールのフォルダを見る。なければ、4 のチェックと、1 の確かめのメールのリンクを押したかを見る
  - **サイトは開けるのに「Down」になる:** Vercel の「Firewall」で、UptimeRobot が止められていないかを見る

## もう一度デプロイする

- **使うとき:** 環境変数や Vercel の設定を変えたあと、コードを変えずに、公開中のサイトへ効かせたいとき
- **する人:** 持ち主

1. Vercel で silmo のプロジェクトを開き、左の並びの「Deployments」を押す
2. 本番に出ている版の点3つを押して「Redeploy」を選び、開いた窓の「Redeploy」を押す

- **できたかの確かめ方:** 新しい版が一覧の一番上に出て、「Ready」になる
- **うまくいかないとき:** 「Error」になったら、その版を開いて「Build Logs」を見る。それまでの版が公開されたままなので、サイトは止まらない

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
5. [もう一度デプロイする](#もう一度デプロイする)。プレビューは、次の push から新しい値で動く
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

- **できたかの確かめ方:** microCMS で経歴を1件保存し直し、その経歴のページを2回再読み込みする。1回目は前の中身のままで、2回目に新しい中身が出る
- **うまくいかないとき:** 2 と 3 の間の更新は、署名が合わずに断られる。3 のあとに保存し直すか、1時間待つと出る
