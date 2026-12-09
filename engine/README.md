# Spot Data Engine

Geofabrikの日本8地域を対象とし、四国4県の県庁所在地が登録した国土地理院の指定緊急避難場所・指定避難所を収集します。元データのIDと情報源を保持し、SQLiteに保存します。Spot本番マップは、配信された緯度・経度0.025度単位（日本で約2〜3 km四方）のファイルを必要な範囲だけ取得します。収集済みの地域では、端末内で半径・カテゴリ・距離順を処理します。データ収録範囲の外や通信障害時は、従来のOverpass検索へ切り替わります。

## 収集とAPI

Python 3.12、SQLiteのRTree、PyOsmium、Shapelyを使います。APIキーと決済情報の登録は不要です。

```sh
python3 -m venv .venv
.venv/bin/pip install -r engine/requirements.txt
.venv/bin/python -m engine sync
.venv/bin/python -m engine export dist
.venv/bin/python -m engine serve
```

- `GET /v1/facilities?lat=33.5671&lng=133.5438&radius=800&category=toilet&page=1&limit=50`
- `GET /v1/facilities?bbox=33.55,133.53,33.58,133.57&category=evacuation&limit=20`
- `GET /v1/metadata` で情報源別の更新日とプロセス内の集計を取得できます。

半径は200～2,000 m、bboxは南・西・北・東の順で最大2度です。結果は直線距離と施設IDの順で安定してページ分割します。SQLiteのRTreeで先に候補を絞り、指定距離を地球上の距離で検証します。検索キャッシュの保持はプロセスのメモリ内に限ります。検索座標・検索履歴はログやDBに保存しません。APIは既定でループバックのみに待機します。GitHub Pagesは静的配信のため、公開ブラウザは同じSQLiteから生成した分割データを使用します。

## 更新と復旧

GitHub Pagesのワークフローを毎日04:43 UTC（日本時間13:43）の予定で実行します。キューの状況で遅延することがあります。頻度はActionsのcronを変更し、集計に表示する時刻は `config.json` の `schedule_utc`・`interval_hours` を合わせます。ローカルでも同じ `sync` コマンドをcron等から実行できます。短時間に同じ地域を繰り返し同期する必要はありません。

初回はGeofabrikの地域PBFだけを取得し、配布元のチェックサムとヘッダーを検証します。次回からGeofabrikのstateと番号付きの地域差分を使い、ノード移動が影響する施設の形状も再計算します。取得途中のファイルを再開できます。レート制限はRetry-Afterに従い、サーバー障害には指数バックオフを使用します。1回で取得する差分数は設定可能です。

各地域の抽出・削除判定・RTree・更新番号を一つのトランザクションで確定します。前回取得済みの地域が提供されなくなった場合は直前の記録を残します。同じ番号の再処理で追加登録しません。地域間の同一OSM IDは一施設として保存し、隣接地域に残る記録を誤削除しません。異なる情報源の位置15 m以内・正規化名称一致・カテゴリ一致を照合候補とし、階・住所・利用条件が明示的に競合する場合は候補から除きます。候補には情報源優先順位を記録し、手動確認が終わるまでは個別の出典・項目を維持します。古さは元データの日付から判定し、取得日で上書きしません。

展開に失敗した場合は前のPagesデプロイが引き続き有効です。ローカルでは `previous.sqlite3` と直前のPBFを保管し、安全に戻す場合は別の作業ディレクトリへコピーして書き出します。Actionsのキャッシュが失効した場合は、その地域のPBFを再取得します。公開Overpassを一括収集には使用しません。

## データとライセンス

- OpenStreetMap contributors / Geofabrik。ODbL 1.0。公開ダッシュボードから機械可読の派生データを取得できます。[OSMの利用条件](https://www.openstreetmap.org/copyright) · [Geofabrikの更新方式](https://download.geofabrik.de/technical.html) · [地域一覧](https://download.geofabrik.de/index-v1.json)
- 国土数値情報「行政区域データ」2026年版。CC BY 4.0。施設所在の都道府県を判定するために加工します。[データ仕様](https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N03-2026.html)
- 国土地理院「指定緊急避難場所・指定避難所データ」。各市町村が登録し随時更新します。指定緊急避難場所は災害種別による指定で、指定避難所とは区分が異なります。最新の指定と開設は市町村へ確認してください。行政データは出典とライセンスを保持して別の配布ファイルに出力します。[公式ダウンロードと利用上の注意](https://hinanmap.gsi.go.jp/index.html) · [国土地理院コンテンツ利用規約](https://www.gsi.go.jp/kikakuchousei/kikakuchousei40182.html)
- 地図はOpenFreeMapの既存タイル配信を使い、一括ダウンロードや独自の永続タイルキャッシュを行いません。施設データのタイル分割は、地図タイルとは別です。[OpenFreeMap](https://openfreemap.org/)
- Spotのソフトウェアライセンスは未決定です。利用者の投稿とAnalyticsの架空サンプルは収集データに含めません。

## 全国への拡張

`config.json` の `national_regions` にGeofabrikの日本地域8区分があります。単独地域は `python -m engine sync --region chugoku` のように使います。同じ作業ディレクトリで複数地域を有効化すると施設IDは共通で管理されます。PyOsmiumは地域別に実行し、大規模地域でメモリが不足する場合は `--location-storage sparse_file_array,/path/to/osmium-index` を使えます。地域間で書き込み処理を並行する場合は作業DBを分離し、検証後に統合してください。

四国の試験配信には既存の無料GitHub Pagesと公開リポジトリの標準Actionsランナーを使います。Pagesはサイト1 GB上限と月100 GBの目安があります。全国版は47都道府県と指定20都市の施設データを検査し、公開ファイルがPagesの容量枠に収まる場合に配備します。同じ無料枠に収まらない場合は、地域別の配信やローカル収集と圧縮済み地域ファイルを使用します。公開サイトの検索用APIサーバーの常時運用は別の実行環境が必要です。[GitHub Pagesの制限](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) · [GitHub Actionsの料金](https://docs.github.com/en/billing/concepts/product-billing/github-actions)
