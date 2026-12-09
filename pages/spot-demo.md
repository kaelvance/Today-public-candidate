# TacCityPark Spot

[Spot](https://kaelvance.github.io/Today-public-candidate/spot/) · [Spot Data Analytics](https://kaelvance.github.io/Today-public-candidate/spot/data-status/) · [Spot Analytics](https://kaelvance.github.io/Today-public-candidate/spot/analytics/) · [Today](https://kaelvance.github.io/Today-public-candidate/today/)

Spotはトイレ、駐車場、休憩場所などを探せる無料の地図アプリです。Analyticsは架空のサンプルだけを使います。現在地は許可後に一度取得し、Overpassには約100 m単位に丸めた検索エリアを送ります。位置履歴は保存しません。投稿やお気に入りは使用中のブラウザに保存されます。

Spot is a free map for finding everyday amenities. Analytics uses fictional data. Spot requests your location once after you grant permission and sends Overpass an approximate search area. It does not store your location history. Contributions and favorites stay in your browser.

## 配備 / Deployment

The [Spot Data Engine and compiled demo](https://github.com/kaelvance/Today-public-candidate/tree/spot-data-engine-assets) use SQLite, OpenStreetMap, Geofabrik and official GSI data. The public browser searches the exported Shikoku facility files. The existing public Overpass API covers searches outside the collected area. [Data sources and operations](https://github.com/kaelvance/Today-public-candidate/tree/spot-data-engine-assets/engine)

The Pages artifact combines the Spot demo in `/spot/` with the Today browser app in `/today/`. The root opens Spot in a browser and redirects existing installed Today shortcuts to Today. Both apps have their own service-worker scope and retain their existing browser storage keys.

The Spot software license remains pending. The MIT license for Today covers Today only. Third-party components and OpenStreetMap data retain their respective licenses. [Third-party notices](https://kaelvance.github.io/Today-public-candidate/spot/THIRD_PARTY_NOTICES.md) · [OpenStreetMap attribution and ODbL](https://www.openstreetmap.org/copyright)
