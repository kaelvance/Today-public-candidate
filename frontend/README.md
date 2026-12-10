# Spot フロントエンドの復元とリリース

`app.recovered.mjs` は本番配信のアプリモジュールを整形した編集用ソースです。`map-canvas.recovered.mjs` は配信済み MapLibre バンドルから分離した Spot の地図コンポーネントです。元の React / TypeScript / Vite 作業ツリー、元の変数名、ビルド設定を再現できるソースマップは、公開履歴と現存するバックアップから取得できませんでした。依存モジュールは既存のバンドルを使い、Spot のタッチ処理とシートは名前付きの独立したモジュールで管理します。

- `map-touch.mjs` は地図上で始まった2本指の操作を調停し、Safari の GestureEvent 経路を補完します。
- `sheet.mjs` はシートの4段階、慣性スナップ、一覧のスクロールとの切替を担当します。
- `touch.css` は操作領域、収納表示、画面サイズ・ダークモード・動きを減らす設定に対応します。
- `build.mjs` は配信版のコミットを基準に、編集用モジュールと既存の依存コードから `demo/` を再生成します。ハッシュ付きアセット名と Service Worker のキャッシュを更新します。

## ビルドとテスト

Node.js 22 以上を使います。浅いチェックアウトでは、ビルド前に基準のコミットを取得します。

```sh
git fetch --depth=1 origin c2464d550f3a1f11a6b47aff459f535015fe76c5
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

[public-candidate の配備設定](https://github.com/kaelvance/Today-public-candidate/blob/public-candidate/.github/workflows/public-browser.yml) の Spot チェックアウトを基準コミット `c2464d550f3a1f11a6b47aff459f535015fe76c5` に戻し、PR を経由してマージします。このコミットに `frontend/` はないため、復元用 PR ではホットフィックスで導入した復元ソースのビルド検査を同時に外すか、ホットフィックスの配備 PR 全体を取り消します。Public browser の `build` と `deploy` の成功を確認します。全国データのチェックポイントが不足する場合は、`workflow_dispatch` の `restore_verified_snapshot` を有効にして検証済み全国スナップショットを使います。
