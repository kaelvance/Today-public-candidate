import html
from urllib.parse import quote

# Positions are schematic and keep prefectures in geographic order.
POSITIONS = (
    (15, 1), (15, 3), (16, 4), (16, 5), (15, 4), (15, 5), (16, 6),
    (16, 7), (15, 7), (14, 7), (14, 8), (16, 9), (15, 9), (14, 9),
    (14, 6), (12, 6), (11, 6), (10, 6), (13, 8), (13, 7), (12, 7),
    (13, 9), (12, 9), (11, 10), (11, 7), (10, 7), (10, 8), (9, 8),
    (11, 9), (10, 10), (8, 7), (7, 7), (8, 8), (7, 8), (6, 8),
    (8, 10), (8, 9), (7, 9), (7, 10), (5, 9), (4, 9), (3, 10),
    (4, 11), (5, 10), (5, 11), (4, 12), (1, 13),
)


def prefecture_summary(data, settings, regions):
    regions_by_code = {int(code): region for region, codes in settings["boundaries"]["area_codes"].items() for code in codes}
    latest = {row["region"]: row["status"] for row in reversed(data["recentRuns"])}
    result = []
    for code, name in enumerate(data["prefectures"], 1):
        region = regions_by_code[code]
        published = region in regions
        if latest.get(region) == "failed":
            status = "更新失敗"
        elif published:
            status = "配信済み"
        else:
            status = "未収集"
        result.append({"code": f"{code:02}", "name": name, "region": region,
                       "count": data["byPrefecture"].get(name, 0 if published else None), "status": status})
    return result


def coverage_map(rows):
    colors = {"配信済み": "published", "更新失敗": "failed", "未収集": "missing"}
    items = []
    for row, (x, y) in zip(rows, POSITIONS, strict=True):
        name, count, status = row["name"], row["count"], row["status"]
        label = f"{name} {status}" + (f" {count:,}件" if count is not None else "")
        short = name if name == "北海道" else name[:-1]
        items.append(f'<a class="prefecture {colors[status]}" style="grid-column:{x};grid-row:{y}" '
                     f'href="#pref-{quote(row["code"])}" aria-label="{html.escape(label)}" title="{html.escape(label)}">'
                     f'{html.escape(short)}</a>')
    return '<div class="map-scroll"><div class="prefecture-map" aria-label="日本の都道府県別データ配信図">' + "".join(items) + '</div></div>'


CSS = """
:root{color-scheme:light dark;--surface:#fff;--canvas:#f3f6fa;--ink:#13223a;--muted:#4d6079;--line:#dce4ee;--accent:#184ebc;--ok:#dbe8ff;--failure:#ffe3da}
@media(prefers-color-scheme:dark){:root{--surface:#152134;--canvas:#0e1828;--ink:#f2f6ff;--muted:#bac8de;--line:#34445c;--accent:#a9c4ff;--ok:#293f6b;--failure:#673a35}}
*{box-sizing:border-box}body{font:15px/1.6 system-ui,sans-serif;color:var(--ink);background:var(--canvas);margin:0}a{color:var(--accent);text-underline-offset:3px}a:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
main{max-width:1130px;margin:auto;padding:clamp(14px,4vw,44px)}header{margin-bottom:22px}h1{font-size:clamp(1.64rem,4vw,2.7rem);letter-spacing:-.045em;line-height:1.16;margin:12px 0 4px}h2{margin:0 0 12px;font-size:1.2rem}p{color:var(--muted);margin:6px 0 14px}
.metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin:0 0 20px;gap:8px}.metrics div,section{background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:clamp(10px,2vw,22px)}.metrics dt{color:var(--muted);font-size:.84rem}.metrics dd{margin:3px 0 0;font-weight:740;font-size:clamp(1.16rem,3vw,1.8rem);font-variant-numeric:tabular-nums}section{margin-bottom:16px}
table{border-collapse:collapse;width:100%;background:var(--surface)}td,th{padding:8px 10px;text-align:left;border-bottom:1px solid var(--line)}th{color:var(--muted);font-size:.81rem}td{font-variant-numeric:tabular-nums}tr:target{background:var(--ok)}
.columns{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:14px}.scroll,.map-scroll{overflow:auto}
.prefecture-map{display:grid;grid-template-columns:repeat(16,minmax(37px,1fr));grid-auto-rows:34px;gap:3px;min-width:635px;padding:8px 2px;background:var(--canvas);border-radius:10px}
.prefecture{display:grid;place-items:center;border-radius:5px;background:var(--surface);border:1px solid var(--line);font-size:.63rem;text-decoration:none;color:var(--muted);white-space:nowrap}
.prefecture.published,.legend .published{background:var(--ok);color:var(--ink)}.prefecture.failed,.legend .failed{background:var(--failure);color:var(--ink)}
.legend{display:flex;gap:8px;row-gap:4px;flex-wrap:wrap;margin:8px 0}.legend span{font-size:.75rem;padding:2px 8px;border:1px solid var(--line);border-radius:5px}
@media(max-width:730px){.columns{display:block}.metrics{grid-template-columns:repeat(2,minmax(0,1fr))}td,th{padding:7px 6px}}
"""
