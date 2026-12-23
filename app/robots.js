import { pageUrl } from "../lib/content";

// 換成自己的網域後才會生效（github.io 子路徑的 robots.txt 不是我們能管的）
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin/"] },
    sitemap: pageUrl("/sitemap.xml"),
  };
}

export const dynamic = "force-static";
