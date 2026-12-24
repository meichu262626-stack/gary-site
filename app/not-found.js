import Link from "next/link";

export const metadata = { title: "找不到這一頁｜Gary營養師", robots: { index: false } };

// 網址打錯或頁面搬走時看到的頁面：直接給路，不要讓人卡住
export default function NotFound() {
  return (
    <div className="article">
      <h1>找不到這一頁</h1>
      <p>網址可能打錯了，或是這一頁已經搬走。從這裡繼續看：</p>
      {[
        ["/", "回首頁"],
        ["/articles/", "減脂怎麼吃"],
        ["/tab/about/", "免費資源"],
      ].map(([href, text]) => (
        <Link key={href} href={href} className="art-card">
          <strong>{text}</strong>
        </Link>
      ))}
    </div>
  );
}
