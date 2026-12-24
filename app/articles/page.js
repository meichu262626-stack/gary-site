import Link from "next/link";
import ArticleTitle from "../../components/ArticleTitle";
import NiceText from "../../components/NiceText";
import { getArticles, GROUPS } from "../../lib/articles";
import { pageUrl } from "../../lib/content";

const title = "減肥怎麼吃？外食、超商、自己煮的減脂吃法｜Gary營養師";
const description = "減肥怎麼吃？超商、麥當勞、手搖飲怎麼點，全聯、好市多怎麼買，一餐要吃多少。Gary營養師整理好的減脂吃法，照著做就可以。";

export const metadata = {
  title,
  description,
  alternates: { canonical: pageUrl("/articles/") },
  openGraph: { title, description, url: pageUrl("/articles/"), images: [{ url: pageUrl("/og/share_2026-12b.jpg"), width: 1200, height: 630 }] },
};

export default function Articles() {
  const all = getArticles();
  const lost = all.find((a) => !GROUPS.includes(a.group));
  if (lost) throw new Error(`文章分類寫錯：${lost.title}`);
  return (
    <div className="article">
      <Link href="/" className="art-back">‹ 回首頁</Link>
      <h1>減肥怎麼吃</h1>
      <nav className="art-jump" aria-label="文章分類">
        {GROUPS.map((g, i) => <a key={g} href={`#g${i + 1}`}>{g}</a>)}
      </nav>
      <Link href="/calorie/" className="art-card art-tool">
        <strong>先算算看：減肥一天要吃多少熱量？</strong>
        <span>輸入身高體重，馬上知道一天吃幾大卡、幾碗飯</span>
      </Link>
      {GROUPS.map((g, i) => (
        <section key={g} id={`g${i + 1}`}>
          <h2>{g}</h2>
          {all.filter((a) => a.group === g).map((a) => (
            <Link key={a.slug} href={`/articles/${a.slug}/`} className="art-card">
              <strong><ArticleTitle text={a.title} /></strong>
              <span><NiceText text={a.description} /></span>
            </Link>
          ))}
        </section>
      ))}
    </div>
  );
}
