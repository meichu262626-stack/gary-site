import Script from "next/script";
import ClickTracker from "./ClickTracker";

// Google 分析：設定環境變數 NEXT_PUBLIC_GA_ID（G-XXXX）才會載入，沒設就什麼都不做
export default function Analytics() {
  const id = process.env.NEXT_PUBLIC_GA_ID;
  if (!id) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive" />
      <Script id="ga" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${id}');`}
      </Script>
      <ClickTracker />
    </>
  );
}
