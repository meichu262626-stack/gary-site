import Link from "next/link";
import { notFound } from "next/navigation";
import ArticleTitle from "../../../components/ArticleTitle";
import Markdown from "../../../components/Markdown";
import { getArticle, getArticles, getNext, shareImage } from "../../../lib/articles";
import { getSite, pageUrl } from "../../../lib/content";

export const dynamicParams = false;

// 按鈕跟內文最後叫人傳的關鍵字是同一份東西
const GIFTS = { 外食: "外食菜單", 菜單: "減脂菜單", 早餐: "早餐懶人包" };
function lineButton(a) {
  const key = a.body.match(/傳「(.+?)」/)?.[1];
  if (!GIFTS[key]) throw new Error(`文章結尾的關鍵字不對：${a.title}`);
  return `加官方 LINE 領${GIFTS[key]}`;
}

export function generateStaticParams() {
  return getArticles().map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }) {
  const a = getArticle((await params).slug);
  if (!a) return {};
  const url = pageUrl(`/articles/${a.slug}/`);
  const title = `${a.title}｜Gary營養師`;
  return {
    title,
    description: a.description,
    alternates: { canonical: url },
    openGraph: { type: "article", title, description: a.description, url, publishedTime: a.date, modifiedTime: a.updated || a.date, images: [{ url: pageUrl(shareImage(a.slug)), width: 1200, height: 630, alt: a.title }] },
  };
}

export default async function Article({ params }) {
  const a = getArticle((await params).slug);
  if (!a) notFound();
  const { social } = await getSite();
  const line = social.find((s) => s.platform === "line")?.url;
  const others = getNext(a);
  const url = pageUrl(`/articles/${a.slug}/`);
  // 給搜尋引擎看的：這是一篇文章、誰寫的、哪天寫的，還有它在網站的哪一層
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: a.title,
        description: a.description,
        image: pageUrl(shareImage(a.slug)),
        datePublished: a.date,
        dateModified: a.updated || a.date,
        inLanguage: "zh-Hant-TW",
        author: { "@type": "Person", name: "Gary營養師", jobTitle: "營養師", url: pageUrl("/") },
        mainEntityOfPage: url,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [["Gary營養師", "/"], ["減肥怎麼吃", "/articles/"], [a.title, `/articles/${a.slug}/`]].map(([name, p], i) => ({ "@type": "ListItem", position: i + 1, name, item: pageUrl(p) })),
      },
    ],
  };
  return (
    <article className="article">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <Link href="/articles/" className="art-back">‹ 看全部文章</Link>
      <h1><ArticleTitle text={a.title} /></h1>
      <p className="art-meta">Gary營養師・{(a.updated || a.date).replaceAll("-", "/")}{a.updated ? " 更新" : ""}</p>
      <Markdown text={a.body} />
      <p className="art-care">健康的人一天蛋 1～2 顆就好。膽固醇高、有慢性病、懷孕或哺乳的人，先問醫師或營養師。</p>
      <a href={line} className="art-line" target="_blank" rel="noopener noreferrer">
        {lineButton(a)}
      </a>
      {others.length > 0 && (
        <>
          <h2 className="art-more">接著看</h2>
          {others.map((o) => (
            <Link key={o.slug} href={`/articles/${o.slug}/`} className="art-card">
              <strong><ArticleTitle text={o.title} /></strong>
            </Link>
          ))}
        </>
      )}
    </article>
  );
}
