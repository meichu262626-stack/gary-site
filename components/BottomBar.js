"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./icons";

// 手機下方固定按鈕：免費資源、預約諮詢、加 LINE（參考包手營養師網站）
export default function BottomBar({ lineUrl, consultUrl }) {
  // 已經在免費資源頁時，左邊改成回首頁，不要連回同一頁
  const path = usePathname() || "";
  const onResources = path.startsWith("/tab/about");
  // 畫面上已經有大顆的「預約免費諮詢」時先收起來，滑過去才出現
  const [hide, setHide] = useState(false);
  useEffect(() => {
    const main = document.querySelector(".fs-main");
    if (!main) return setHide(false);
    const io = new IntersectionObserver(([e]) => setHide(e.isIntersecting));
    io.observe(main);
    return () => io.disconnect();
  }, [path]);
  return (
    <nav className={`bottom-bar${hide ? " bb-hide" : ""}`} aria-label="快速連結">
      <div className="bottom-bar-inner">
        <Link href={onResources ? "/" : "/tab/about"} className="bb-text">
          {onResources ? "回首頁" : "免費資源"}
        </Link>
        <a href={consultUrl} className="bb-main" target="_blank" rel="noopener noreferrer">
          預約免費諮詢
        </a>
        <a href={lineUrl} className="bb-line" target="_blank" rel="noopener noreferrer" aria-label="加入官方 LINE">
          <Icon name="line" size={30} />
        </a>
      </div>
    </nav>
  );
}
