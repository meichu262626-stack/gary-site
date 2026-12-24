"use client";

import { useEffect } from "react";

// 第一屏載完後，把下面的圖片由上往下、一次兩張先載好。
// 不能一次全部開始：慢網路時會互相搶頻寬，滑到哪都是空的。
export default function ImagePreloader() {
  useEffect(() => {
    if (navigator.connection?.saveData) return;
    let stopped = false;
    let timer;
    const start = () => {
      timer = setTimeout(() => {
        // 收起來的「看更多」裡面的圖，等打開再載，不浪費流量
        const queue = [...document.querySelectorAll('img[loading="lazy"]')].filter(
          (img) => !img.closest("details:not([open])")
        );
        const next = () => {
          if (stopped) return;
          const img = queue.shift();
          if (!img) return;
          img.loading = "eager";
          if (img.complete) return next();
          img.addEventListener("load", next, { once: true });
          img.addEventListener("error", next, { once: true });
        };
        next();
        next();
      }, 300);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      stopped = true;
      clearTimeout(timer);
      window.removeEventListener("load", start);
    };
  }, []);
  return null;
}
