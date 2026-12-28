import "./globals.css";
import { Noto_Sans } from "next/font/google";

// 英文字型放在自己網站上；中文用手機內建字型（iPhone 蘋方、Android 思源黑體），不用下載，開得快
const notoSans = Noto_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800", "900"], variable: "--font-latin", display: "swap" });
import { getSite, SITE_ORIGIN, pageUrl, consultLink } from "../lib/content";
import BottomBar from "../components/BottomBar";
import { getArticles } from "../lib/articles";
import { getGift } from "../lib/gift";
import Analytics from "../components/Analytics";
import ImagePreloader from "../components/ImagePreloader";

// 分享預覽圖用 JPG（LINE 對 WebP 支援不穩）
const OG_IMAGE = { url: pageUrl("/og/share_2026-12b.jpg"), width: 1200, height: 630, alt: "Gary營養師｜開心吃，不復胖" };

export async function generateMetadata() {
  const { profile } = await getSite();
  const description = profile.seoDescription || profile.description.replace(/\n/g, " ");
  return {
    metadataBase: new URL(SITE_ORIGIN),
    title: profile.seoTitle,
    description,
    alternates: { canonical: pageUrl("/") },
    openGraph: {
      type: "website",
      locale: "zh_TW",
      url: pageUrl("/"),
      title: profile.seoTitle,
      description,
      images: [OG_IMAGE],
    },
    twitter: { card: "summary_large_image", title: profile.seoTitle, description, images: [OG_IMAGE] },
    robots: { index: true, follow: true },
    // Google 搜尋登記用：搬到自己的網址那天才設
    ...(process.env.GOOGLE_SITE_VERIFICATION && { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } }),
  };
}

export const viewport = { width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }) {
  const site = await getSite();
  const { profile, social } = site;
  const lineUrl = social.find((s) => s.platform === "line")?.url;
  const consultUrl = consultLink(site);
  // 每篇文章送什麼，下方固定列要跟文章裡的按鈕一樣
  const gifts = Object.fromEntries(getArticles().map((a) => { const g = getGift(a); return [a.slug, { key: g.key, name: g.name, short: g.short }]; }));
  // 給搜尋引擎看的「這個人是誰」
  const personLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: "營養師",
    url: pageUrl("/"),
    image: pageUrl("/og/avatar.jpg"),
    sameAs: social.map((s) => s.url).filter((u) => /^https?:/.test(u)),
  };
  return (
    <html lang="zh-Hant-TW" className={notoSans.variable} style={{ "--theme": profile.theme, "--page-bg": profile.background }}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }} />
        <div className="page">
          <main className="container">{children}</main>
          <footer className="footer">
            <span>© {new Date().getFullYear()} {profile.name}</span>
          </footer>
        </div>
        <BottomBar lineUrl={lineUrl} consultUrl={consultUrl} gifts={gifts} />
        <Analytics />
        <ImagePreloader />
      </body>
    </html>
  );
}
