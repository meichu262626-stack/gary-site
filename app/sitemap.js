import { getSite, pageUrl } from "../lib/content";

// 給 Google 的網站地圖：首頁＋每個分頁（後台不放）
export default async function sitemap() {
  const site = await getSite();
  const updated = "2026-12-23";
  return [
    { url: pageUrl("/"), lastModified: updated, changeFrequency: "weekly", priority: 1 },
    ...site.pages.flatMap((p) => [
      { url: pageUrl(`/tab/${p.slug}/`), lastModified: updated, changeFrequency: "monthly", priority: 0.8 },
      { url: pageUrl(`/pages/${p.slug}/`), lastModified: updated, changeFrequency: "monthly", priority: 0.6 },
    ]),
  ];
}

export const dynamic = "force-static";
