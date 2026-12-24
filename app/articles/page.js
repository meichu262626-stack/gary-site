import Link from "next/link";
import ArticleTitle from "../../components/ArticleTitle";
import NiceText from "../../components/NiceText";
import { getArticles } from "../../lib/articles";
import { pageUrl } from "../../lib/content";

const title = "外食減脂怎麼吃｜Gary營養師";
const description = "超商、麥當勞、手搖飲、早餐、三餐外食怎麼搭。Gary營養師整理好的減脂吃法，照著點就可以。";

export const metadata = {
  title,
  description,
  alternates: { canonical: pageUrl("/articles/") },
  openGraph: { title, description, url: pageUrl("/articles/") },
};

export default function Articles() {
  return (
    <div className="article">
      <Link href="/" className="art-back">‹ 回首頁</Link>
      <h1>外食減脂怎麼吃</h1>
      {getArticles().map((a) => (
        <Link key={a.slug} href={`/articles/${a.slug}/`} className="art-card">
          <strong><ArticleTitle text={a.title} /></strong>
          <span><NiceText text={a.description} /></span>
        </Link>
      ))}
    </div>
  );
}
