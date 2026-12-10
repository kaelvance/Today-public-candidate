"""Publish controlled release measurements, with no client telemetry."""
import html
import json
import shutil


def write_status(site, report):
    status = site / "data-status"
    target = status / "performance"
    target.mkdir(parents=True, exist_ok=True)
    data = json.loads(report.read_text())
    shutil.copyfile(report, target / "results.json")
    esc = html.escape

    def table(rows):
        body = "".join(
            f"<tr><th scope='row'>{esc(row['label'])}</th>"
            f"<td>{esc(str(row.get('before') if row.get('before') is not None else '未計測'))}</td>"
            f"<td>{esc(str(row.get('after') if row.get('after') is not None else '未計測'))}</td></tr>"
            for row in rows
        )
        return "<table><thead><tr><th>指標</th><th>変更前</th><th>変更後</th></tr></thead><tbody>" + body + "</tbody></table>"

    (target / "index.html").write_text(f"""<!doctype html><html lang="ja"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Spot パフォーマンス計測</title><link rel="stylesheet" href="../status.css">
<main><header><a href="../">Spot Data Analyticsへ戻る</a><h1>リリースの性能計測</h1>
<p>{esc(data['environment'])}</p><p>対象バージョン {esc(data['beforeVersion'])} → {esc(data['afterVersion'])}</p>
<p>公開時の検証値です。利用者の位置情報・端末情報・閲覧ログは収集していません。</p></header>
<section><h2>初回表示・通信・描画</h2>{table(data['overview'])}</section>
<section><h2>地図モード別の切替通信</h2>{table(data['modes'])}
<p>切替を順に計測しています。直前のモードで読み込んだタイルは再利用されます。</p></section>
<p><a href="results.json">計測条件と数値（JSON）</a></p></main></html>
""", encoding="utf-8")
    index = status / "index.html"
    body = index.read_text()
    if 'href="performance/"' not in body:
        link = '<p><a href="performance/">リリース別の性能計測</a></p>'
        index.write_text(body.replace("</header>", link + "</header>", 1), encoding="utf-8")
