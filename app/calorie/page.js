import Link from "next/link";
import ArticleTitle from "../../components/ArticleTitle";
import CalorieCalc from "../../components/CalorieCalc";
import Markdown from "../../components/Markdown";
import { getArticle, shareImage } from "../../lib/articles";
import { getSite, pageUrl } from "../../lib/content";

const name = "減肥一天要吃多少熱量？BMI、TDEE 線上計算";
const title = `${name}｜Gary營養師`;
const description = "輸入身高、體重、年齡和活動量，馬上算出 BMI、基礎代謝率、TDEE，還有減肥一天抓多少大卡、幾公克蛋白質、幾碗飯。";
const url = pageUrl("/calorie/");

export const metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url, images: [{ url: pageUrl(shareImage("calorie")), width: 1200, height: 630, alt: name }] },
};

const BODY = `## BMI 多少算正常？

體重（公斤）除以身高（公尺），再除以一次身高，就是 BMI。像是 160 公分、60 公斤：60 ÷ 1.6 ÷ 1.6，大約 23.4。國民健康署這樣分：

| BMI | 分類 |
|---|---|
| 不到 18.5 | 過輕 |
| 18.5～23.9 | 正常 |
| 24～26.9 | 過重 |
| 27～29.9 | 輕度肥胖 |
| 30～34.9 | 中度肥胖 |
| 35 以上 | 重度肥胖 |

練得比較壯的人，肌肉多，BMI 會偏高，要跟腰圍一起看。國民健康署的標準，男生腰圍 90 公分以上、女生 80 公分以上，就是肚子的脂肪太多。

## 基礎代謝率和 TDEE 是什麼？

- **基礎代謝率（BMR）**：躺著不動，心跳、呼吸、維持體溫就要用掉的熱量
- **TDEE**：再加上走路、工作、運動，一整天總共用掉的熱量

減肥就是吃得比 TDEE 少一點。過重的人一天少 300～500 大卡，體重正常的人少 200～300 大卡，慢慢來比較撐得住。

## 為什麼不能吃太少？

吃得比基礎代謝還少，很難吃夠營養，也很容易餓到暴食。這裡算出來的數字，不會低於你的基礎代謝，女生最少 1,200 大卡，男生最少 1,500 大卡。

## 常見問題

**算出來的數字準嗎？**
這是用公式估的，每個人會差一點。照著吃兩到三週，體重沒動，先看飲料、點心和醬有沒有算進去。都算了還是沒動，就每天多走 20 分鐘。

**活動量要選哪一個？**
拿不定就選比較少的那一個。大部分上班族選「大部分時間坐著」就好。

**一定要每天算熱量嗎？**
不用。先知道自己大概吃多少，再學會一餐怎麼抓，之後看著盤子就會了。

**懷孕、生病的人可以照這個減嗎？**
不行。懷孕、哺乳、有慢性病或正在用藥的人，先問醫師或營養師。`;

const NEXT = ["hand-portion-guide", "protein-per-meal", "eating-out-fat-loss-menu"];

export default async function Calorie() {
  const { social } = await getSite();
  const line = social.find((s) => s.platform === "line")?.url;
  return (
    <article className="article calc-page">
      <Link href="/articles/" className="art-back">‹ 看全部文章</Link>
      <h1><ArticleTitle text={name} /></h1>
      <p className="calc-lead">填完按「算一算」。<span className="nb">數字只在你的手機裡算，不會傳出去。</span></p>
      <CalorieCalc />
      <a href={line} className="art-line" target="_blank" rel="noopener noreferrer">
        知道要吃多少了，加 LINE 領減脂菜單
      </a>
      <p className="calc-line">加入後傳「菜單」，領 22 頁減脂菜單。</p>
      <Markdown text={BODY} />
      <h2 className="art-more">接著看</h2>
      {NEXT.map((slug) => {
        const a = getArticle(slug);
        if (!a) throw new Error(`熱量計算頁找不到文章：${slug}`);
        return (
          <Link key={slug} href={`/articles/${slug}/`} className="art-card">
            <strong><ArticleTitle text={a.title} /></strong>
          </Link>
        );
      })}
    </article>
  );
}
