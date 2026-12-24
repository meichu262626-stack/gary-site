import fs from "node:fs";
import path from "node:path";

const DIR = path.join(process.cwd(), "data", "articles");

// 讀 data/articles/*.md：檔頭是 --- 包起來的欄位，下面是內文
export function getArticles() {
  if (!fs.existsSync(DIR)) return [];
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".md"))
    .sort()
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
      for (const k of ["slug", "title", "description", "date"]) if (!meta[k]) throw new Error(`${f} 少了 ${k}`);
      return { ...meta, body: m[2].trim() };
    });
}

export const getArticle = (slug) => getArticles().find((a) => a.slug === slug) || null;
