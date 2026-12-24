import fs from "node:fs";
import path from "node:path";

const DIR = path.join(process.cwd(), "data", "articles");

// 讀 data/articles/*.md：檔頭是 --- 包起來的欄位，下面是內文
export function getArticles() {
  if (!fs.existsSync(DIR)) return [];
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".md"))
    .sort((a, b) => parseInt(a) - parseInt(b))
    .map((f) => {
      const raw = fs.readFileSync(path.join(DIR, f), "utf8");
      const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
      if (!m) throw new Error(`文章檔頭格式不對：${f}`);
      const meta = Object.fromEntries(
        m[1]
          .split("\n")
          .filter((l) => l.includes(":"))
          .map((l) => {
            const i = l.indexOf(":");
            return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^["']|["']$/g, "")];
          })
      );
      for (const k of ["slug", "title", "description", "date", "group"]) if (!meta[k]) throw new Error(`${f} 少了 ${k}`);
      return { ...meta, body: m[2].trim() };
    });
}

// 總表的分類順序
export const GROUPS = ["外面吃", "自己買、自己煮", "份量和觀念"];

// 「接著看」：檔頭 related 寫的先放（slug 用逗號分開，還沒上線的跳過），不夠再從同一類的下一篇接著輪
export const getNext = (a, n = 3) => {
  const all = getArticles();
  const me = all.findIndex((x) => x.slug === a.slug);
  const rest = [...all.slice(me + 1), ...all.slice(0, me)];
  const picked = (a.related || "").split(",").map((s) => rest.find((x) => x.slug === s.trim())).filter(Boolean);
  const more = [...rest.filter((x) => x.group === a.group), ...rest.filter((x) => x.group !== a.group)];
  return [...new Set([...picked, ...more])].slice(0, n);
};

// 每篇自己的分享圖（工具/分享圖.mjs 做的），還沒做就用全站那一張
export const shareImage = (slug) =>
  fs.existsSync(path.join(process.cwd(), "public", "og", "a", `${slug}.jpg`)) ? `/og/a/${slug}.jpg` : "/og/share_2026-12b.jpg";

export const getArticle = (slug) => getArticles().find((a) => a.slug === slug) || null;
