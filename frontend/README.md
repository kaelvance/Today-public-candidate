# Spot フロントエンドの復元とリリース

`app.recovered.mjs` は本番配信のアプリモジュールを整形した編集用ソースです。`map-canvas.recovered.mjs` は配信済み MapLibre バンドルから分離した Spot の地図コンポーネントです。元の React / TypeScript / Vite 作業ツリー、元の変数名、ビルド設定を再現できるソースマップは、公開履歴と現存するバックアップから取得できませんでした。依存モジュールは既存のバンドルを使い、Spot のタッチ処理とシートは名前付きの独立したモジュールで管理します。

- `map-touch.mjs` は地図上で始まった2本指の操作を調停し、Safari の GestureEvent 経路を補完します。
- `sheet.mjs` はシートの4段階、慣性スナップ、一覧のスクロールとの切替を担当します。
- `touch.css` は操作領域、収納表示、画面サイズ・ダークモード・動きを減らす設定に対応します。
- `build.mjs` は固定したランタイムと編集用モジュールから `demo/` を再生成します。ハッシュ付きアセット名と Service Worker のキャッシュを更新します。

## ビルドとテスト

Node.js 22 以上を使います。ビルドはチェックアウト内のファイルから再現できます。

```sh
node frontend/build.mjs
node --test frontend/unit.test.mjs
python3 -m unittest discover -s tests/data-engine
```

ジェスチャー検証は配信可能なディレクトリを HTTP で起動し、`SPOT_URL` に Spot のルートを指定します。施設一覧の検証では実際の分割施設データを置いてください。`SPOT_PHASE=before` は比較対象用です。検証時のみ地図のカメラを読めるようにし、Chromium では入力プロトコルのマルチタッチ、WebKit では TouchEvent を座標・指の識別子付きで送ります。実機 Safari の入力処理を確認するには iPhone が必要です。

```sh
npm ci --prefix frontend
npm exec --prefix frontend -- playwright-core install --with-deps chromium webkit
SPOT_URL=http://localhost:4183/Today-public-candidate/spot/ npm --prefix frontend run test:browser
SPOT_URL=http://localhost:4183/Today-public-candidate/spot/ npm --prefix frontend run test:motion
```

## 配備の復元

[public-candidate の配備設定](https://github.com/kaelvance/Today-public-candidate/blob/public-candidate/.github/workflows/public-browser.yml) を性能更新前のコミット `90258c4f38209cc82f6dc7178dd37f8139d213a9` の内容に戻す PR をマージします。以前の配信アセット、ビルド方式と配備検証をまとめて復元します。Public browser の `build` と `deploy` を確認します。全国チェックポイントが利用できない場合は、`workflow_dispatch` の `restore_verified_snapshot` で既存の検証済みスナップショットから配備できます。

## 開発・配備用のモジュール

配信から復元できたエントリハンドリングと地図コンポーネントに加え、施設取得、画像、タッチ、ボトムシート、訪問済みシェルの保全を独立したモジュールで管理します。元の TypeScript/Vite ソースは公開アーカイブ内で確認できません。旧版の固定したランタイムは `legacy/` から読み込みます。ビルド時の Git 操作やネットワーク接続は不要です。

`node frontend/build.mjs` を実行すると、固定ランタイムと編集用モジュールから同じハッシュの生成物を作れます。テスト依存関係は `npm ci --prefix frontend` で固定します。`node --test frontend/unit.test.mjs` は初回パック、セルのキャッシュ、地図ズーム境界、タッチとシートを検証します。`node frontend/performance-gate.mjs` はローカルの指定ページに対して通信予算、初期表示、ピンチ、シート、画像要求を検査します。GitHub Actionsのテスト用外部タイルは固定データで、リリースには含めません。

全国配信は既存の SQLite 出力を維持します。`python -m engine.startup demo --performance-report frontend/performance-lab.json` で同じ配信データから初期表示パックと実測値ページを組み立てます。初回以外の施設照会は全国目録と既存セルを利用します。

## 応答性更新のロールバック

この応答性更新のみを取り消す場合は、本更新の配備 PR を取り消して `public-browser.yml` の Spot アセット参照を `531455a336e0719a7fd28c0c6b79e3d3ad3376c9` に戻します。マージ後の Public browser ワークフローに続き、Spot の `index-a3bfb3ccc24a.js` と全国のデータ状態を確認します。

## 初回表示と端末での計測

通常起動では初期施設データとアプリの取得を先に開始します。施設一覧を描画した直後に地図を起動し、施設データや通信が遅い場合も起動処理を最大約85 msで開始します。この間に受け付けた施設選択・現在地・ズームは、地図の準備後に反映します。カテゴリの絞り込み結果とピン用GeoJSONは、同じ検索結果が有効な間に再利用します。切替後も表示される施設行は、表示内容が同じ場合に再利用します。

SafariでSpotに「?measure=1」を付けて開き、「端末計測」を開きます。初回施設表示・地図準備を確認し、「生活設備」→「トイレ」→「生活設備」を数回切り替えます。一覧のDOM更新、次の描画フレーム、地図の描画通知を別々に記録します。「ピンチ計測（3秒）」を押した後で地図を拡大・縮小すると、その3秒間の画面フレーム間隔を確認できます。Wi-Fiとモバイル回線、初回と再訪を分けて計測すると比較しやすくなります。計測結果はページ内にのみ保持され、「結果をコピー」で明示的に取り出せます。

変更前後を比較する自動試験は「node frontend/responsive.qa.mjs」です。SPOT_BEFORE_URL、SPOT_AFTER_URL、SPOT_OUTPUTを指定します。機能の確認は「node frontend/device-measure.qa.mjs」で、SPOT_URLを指定します。

## 連続操作と通信障害の検証

モバイルの初期一覧は12行です。「さらに表示」で28件ずつ追加します。件数とピンは全検索結果を対象にします。旧版と同じ東京駅周辺の保存データをビルド時に同梱し、該当範囲の検索と投稿時の重複照合で展開します。施設データの配信版が切り替わったときは目録を再取得し、一度だけ検索をやり直します。

実データがあるローカルの配信先を `SPOT_URL` に設定し、`node frontend/quality.qa.mjs` で初期施設データと地図モジュールの通信失敗、画像欠落、一覧の追加表示、回転時の出典表示を確認できます。画像が欠ける場合は選択モードを維持して状態を表示します。

この変更のロールバックは配備PRを取り消し、`public-browser.yml` の参照を `d329e73870f3255765f497cf7f613d52ef8f4784` に戻します。配備後に `index-4fd0be9f816a.js` と全国データの状態を確認します。
