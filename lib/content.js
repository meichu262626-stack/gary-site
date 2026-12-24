import site from "../data/site.json";

// 放在 GitHub Pages 子路徑（/gary-site）時，圖片路徑要加上前綴；Railway 上則是空字串
const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";

// 網站對外的網域（分享預覽圖、og:url 要用完整網址）。上線時用環境變數 SITE_URL 設定
export const SITE_ORIGIN = (process.env.SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export function pageUrl(path) {
  return SITE_ORIGIN + BASE + path;
}

function withBase(value) {
  if (typeof value === "string") return value.startsWith("/images/") ? BASE + value : value;
  if (Array.isArray(value)) return value.map(withBase);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, withBase(v)]));
  }
  return value;
}

const SB_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SB_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// 有設定 Supabase 就從資料庫讀（每 60 秒更新一次）；沒設定或讀失敗就用 data/site.json
async function loadRaw() {
  if (SB_URL && SB_KEY) {
    try {
      const res = await fetch(`${SB_URL}/rest/v1/site_content?id=eq.site&select=data`, {
        headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` },
        next: { revalidate: 60 },
      });
      if (res.ok) {
        const rows = await res.json();
        if (rows[0]?.data?.profile) return rows[0].data;
      }
    } catch {}
  }
  return site;
}

export async function getSite() {
  return withBase(await loadRaw());
}

// 「預約免費諮詢」按鈕連到哪：看 role，不看網址（連結換掉也找得到）
export function consultLink(site) {
  return site.blocks.flatMap((b) => (b.type === "list" ? b.items : [])).find((it) => it.role === "consult")?.url;
}

export async function getPage(slug) {
  const s = await getSite();
  return s.pages.find((p) => p.slug === slug) || null;
}
