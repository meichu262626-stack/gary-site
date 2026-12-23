"use client";

import { useEffect } from "react";

// 第一屏載完後，趁空檔把下面的圖片依序先載好，往下滑就不會空一下
export default function ImagePreloader() {
  useEffect(() => {
    if (navigator.connection?.saveData) return;
    let timer;
    const start = () => {
      timer = setTimeout(() => {
        document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
          img.loading = "eager";
        });
      }, 1200);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("load", start);
    };
  }, []);
  return null;
}
