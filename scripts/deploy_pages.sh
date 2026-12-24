#!/bin/bash
# 把網站輸出成靜態檔，推到 GitHub 的 gh-pages 分支（GitHub Pages 會自動上線）
# 用法：bash scripts/deploy_pages.sh
set -euo pipefail
cd "$(dirname "$0")/.."
export PATH="$HOME/.local/node/bin:$PATH"

# 草稿分支不能上線
if [ "$(git branch --show-current)" != "main" ]; then echo "不在 main 分支，停止上線"; exit 1; fi

# 學員圖不放倉庫，上線前才從倉庫外的資料夾放進來
STUDENT="../學員圖_上線才放進去"
[ -d "$STUDENT" ] && cp "$STUDENT"/* public/images/
if git ls-files -ci --exclude-standard | grep -q "public/images"; then echo "有學員圖被加進倉庫，停止上線"; exit 1; fi
# 文章先檢查（炸物、加工肉、不推薦品牌、組數和熱量對不對），有一個沒過就不上線
CHECK="../工具/文章檢查.py"
if [ -f "$CHECK" ]; then python3 "$CHECK" data/articles || { echo "文章檢查沒過，停止上線"; exit 1; }; fi
# 每篇文章的分享圖照現在的標題重做一次（標題改了，圖才會跟著改）
SHARE="../工具/分享圖.mjs"
if [ -f "$SHARE" ]; then node "$SHARE" | tail -1 || { echo "分享圖沒做好，停止上線"; exit 1; }; fi
# 網站用到的圖少一張就不上線
for f in $(grep -oE '/images/[^"]+' data/site.json | sort -u); do [ -f "public$f" ] || { echo "少了圖：$f，停止上線"; exit 1; }; done

rm -rf out
GITHUB_PAGES=1 NEXT_PUBLIC_GA_ID=${NEXT_PUBLIC_GA_ID:-G-7C4LRZXC1Z} SITE_URL=https://meichu262626-stack.github.io NEXT_TELEMETRY_DISABLED=1 npx next build
# 網站上沒用到的圖不要傳上去（例如收起來的學員照），本機檔案不動
for f in out/images/*; do
  grep -q "$(basename "$f")" data/site.json || { echo "不上傳沒用到的圖：$(basename "$f")"; rm "$f"; }
done
touch out/.nojekyll   # 不加的話 GitHub 會忽略 _next 資料夾

REMOTE=$(git remote get-url origin)
cd out
git init -q -b gh-pages
# 借用旁邊倉庫已經有的檔案，推的時候只傳有變的，沒變的圖不重傳（要先 fetch 過 gh-pages，文章.sh 會做）
(cd ../.git/objects && pwd) > .git/objects/info/alternates
git add -A
git -c user.name="$(git -C .. config user.name)" -c user.email="$(git -C .. config user.email)" commit -q -m "更新網站 $(date '+%Y-%m-%d %H:%M')"
# 做一份索引，git 才分得出哪些已經在線上（12-24 試過：3.9 MB 變 0.6 MB）。做不成就照舊整包傳
LIVE=$(git -C .. rev-parse -q --verify origin/gh-pages || true)
if [ -n "$LIVE" ] && git update-ref refs/live "$LIVE" && git repack -adqb; then
  echo "這次要傳 $(( $(git rev-list --use-bitmap-index --objects --disk-usage HEAD "^$LIVE") / 1024 )) KB（整個網站 $(( $(git rev-list --objects --disk-usage HEAD) / 1024 )) KB）"
fi
git push -q -f "$REMOTE" gh-pages
echo "已推上 gh-pages"
