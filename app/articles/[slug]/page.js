import Link from "next/link";
import { notFound } from "next/navigation";
import ArticleTitle from "../../../components/ArticleTitle";
import Markdown from "../../../components/Markdown";
import { getArticle, getArticles } from "../../../lib/articles";
import { getSite, pageUrl } from "../../../lib/content";

export const dynamicParams = false;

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
    openGraph: { type: "article", title, description: a.description, url, publishedTime: a.date, images: [pageUrl("/og/share_2026-12b.jpg")] },
  };
}

export default async function Article({ params }) {
  const a = getArticle((await params).slug);
  if (!a) notFound();
  const { social } = await getSite();
  const line = social.find((s) => s.platform === "line")?.url;
  const others = getArticles().filter((x) => x.slug !== a.slug);
  const ld = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.description,
    datePublished: a.date,
    inLanguage: "zh-Hant-TW",
    author: { "@type": "Person", name: "Gary營養師", jobTitle: "營養師", url: pageUrl("/") },
    mainEntityOfPage: pageUrl(`/articles/${a.slug}/`),
  };
  return (
    <article className="article">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <Link href="/articles/" className="art-back">‹ 看全部文章</Link>
      <h1><ArticleTitle text={a.title} /></h1>
      <p className="art-meta">Gary營養師・{a.date.replaceAll("-", "/")}</p>
      <Markdown text={a.body} />
      <a href={line} className="art-line" target="_blank" rel="noopener noreferrer">
        加官方 LINE 領菜單
      </a>
      {others.length > 0 && (
        <>
          <h2 className="art-more">接著看</h2>
          {others.slice(0, 3).map((o) => (
            <Link key={o.slug} href={`/articles/${o.slug}/`} className="art-card">
              <strong><ArticleTitle text={o.title} /></strong>
            </Link>
          ))}
        </>
      )}
    </article>
  );
}
