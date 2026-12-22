# 比對 Portaly 線上頁面跟我們的備份有沒有不一樣（Gary 在 Portaly 改了東西，我們這邊也要跟著改）
# 用法：python3 -I scripts/check_portaly.py
import json, re, sys, urllib.request, pathlib

BACKUP = pathlib.Path(__file__).resolve().parents[2] / "備份" / "next_data.json"
req = urllib.request.Request("https://portaly.cc/gary_nutri365", headers={"User-Agent": "Mozilla/5.0"})
html = urllib.request.urlopen(req, timeout=30).read().decode("utf-8")
m = re.search(r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>', html, re.S)
if not m:
    sys.exit("抓不到 Portaly 頁面內容（可能改版或網站掛了）")
new = json.loads(m.group(1))["props"]
old = json.load(open(BACKUP))["props"]

def walk(o, texts, urls):
    if isinstance(o, str):
        if o.startswith("http"):
            if not any(s in o for s in ("portaly", "firebasestorage", "googleapis")):
                urls.add(o)
        elif len(o) > 3 and not re.match(r"^[\w\-\.@]+$", o):
            texts.add(o.strip())
    elif isinstance(o, dict):
        for k, v in o.items():
            if k not in ("buildId", "query", "runtimeConfig"):
                walk(v, texts, urls)
    elif isinstance(o, list):
        for v in o:
            walk(v, texts, urls)
    return texts, urls

ot, ou = walk(old, set(), set())
nt, nu = walk(new, set(), set())
diff = {"新增文字": nt - ot, "消失文字": ot - nt, "新增連結": nu - ou, "消失連結": ou - nu}
if not any(diff.values()):
    print("Portaly 跟備份一樣，不用更新")
else:
    for k, v in diff.items():
        for x in sorted(v):
            print(f"{k}：{x[:80]}")
