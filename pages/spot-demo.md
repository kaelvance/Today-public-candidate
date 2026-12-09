# TacCityPark Spot

[Spot](https://kaelvance.github.io/Today-public-candidate/spot/) · [Spot Data Analytics](https://kaelvance.github.io/Today-public-candidate/spot/data-status/) · [Spot Analytics](https://kaelvance.github.io/Today-public-candidate/spot/analytics/) · [Today](https://kaelvance.github.io/Today-public-candidate/today/)

Spot Experience Revolutionは、公衆トイレ、自動販売機、ゴミ箱、ベンチ、飲料水設備、無料Wi-Fiなどを探せる無料の生活設備マップです。地図の種類は標準・航空写真・ハイブリッドから選べます。収集済みの地域では、地図を動かすと周辺の検索結果も更新されます。

現在地は許可後に一度取得します。収集済みの範囲外では、検索時に約100 m単位に丸めたエリアをOverpassに送ります。「飲料水」を選ぶと、飲料水設備だけを照会します。位置履歴は保存しません。投稿とお気に入りは使用中のブラウザに保存されます。Spot Analyticsは架空のサンプルデータを使い、Spot Data Analyticsは施設収集の実績を表示します。

Spot Experience Revolution is a free map for finding public restrooms, vending machines, public bins, benches, drinking water, Wi-Fi, and other everyday amenities. Choose Standard, Aerial, or Hybrid. Moving the map refreshes results in collected areas. Spot requests your location once with permission. Searches outside the collected coverage send an approximate area to Overpass. Contributions and favorites stay in your browser. Spot Analytics uses sample data, and Spot Data Analytics shows facility collection metrics.

## 航空写真 / Imagery

Spotは、表示に必要な地理院タイルの全国最新写真（シームレス、タイルズーム2〜18）をリアルタイムに読み込みます。ハイブリッドではOpenStreetMap由来の道路や地名を重ねます。航空写真が利用できない場所や縮尺では標準地図が表示されます。地図には出典へのリンクと「GRUS画像（© Axelspace）」を掲載しています。[地理院タイルの仕様と利用条件](https://maps.gsi.go.jp/development/ichiran.html#seamlessphoto) · [地図の利用手続](https://www.gsi.go.jp/LAW/2930-index.html)

Spot loads aerial tiles directly from GSI on demand. Hybrid overlays roads and labels from OpenStreetMap. The map displays the original credits, including GRUS imagery (© Axelspace).

## 配備 / Deployment

The [Spot Data Engine and compiled demo](https://github.com/kaelvance/Today-public-candidate/tree/spot-refinement-assets) use SQLite, OpenStreetMap, Geofabrik and official GSI data. The public browser searches the validated facility cells exported from eight Japanese Geofabrik extracts. The dashboard reports coverage by prefecture. The existing public Overpass API covers searches outside the collected area. [Data sources and operations](https://github.com/kaelvance/Today-public-candidate/tree/spot-refinement-assets/engine)

The Pages artifact combines the Spot demo in `/spot/` with the Today browser app in `/today/`. The root opens Spot in a browser and redirects existing installed Today shortcuts to Today. Both apps have their own service-worker scope and retain their existing browser storage keys.

To roll back the interface through the normal Pages workflow, revert the release pull request or restore the previous Spot asset reference `3d5decc57b7d64540c1bdd9d09492409da3e22dd` in the checkout step. Restore the previous workflow to restore the Shikoku-only collection configuration and its cache key.

The Spot software license remains pending. The MIT license for Today covers Today only. Third-party components and OpenStreetMap data retain their respective licenses. [Third-party notices](https://kaelvance.github.io/Today-public-candidate/spot/THIRD_PARTY_NOTICES.md) · [OpenStreetMap attribution and ODbL](https://www.openstreetmap.org/copyright)
