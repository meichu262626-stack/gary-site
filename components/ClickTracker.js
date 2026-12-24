"use client";

import { useEffect } from "react";

// 記錄每顆按鈕／連結被點了幾次，送到 Google 分析（事件名稱：cta_click）
// 在 Google 分析：報表 → 參與 → 事件 → cta_click，看 cta_label（按了什麼）和 cta_area（在哪一區）
const AREAS = [
  [".bottom-bar", "下方固定列"],
  [".fs, .hero", "第一屏"],
  [".calc-page, .art-tool", "熱量計算"],
  [".article", "文章"],
  [".home-art", "首頁文章"],
  [".igv", "精選影片"],
  [".cover-buttons, .round-btn", "封面按鈕"],
  [".social", "社群圖示"],
  [".tabs", "分頁"],
  [".res", "免費資源"],
  [".quotes", "學員好評"],
  [".social-card", "社群卡片"],
  [".collection-card", "資源卡片"],
  [".list", "按鈕清單"],
  [".img-card", "圖片"],
  [".modal", "彈窗"],
  [".follow", "追蹤和分享"],
];

export default function ClickTracker() {
  useEffect(() => {
    const onClick = (e) => {
      const el = e.target.closest("a, button");
      if (!el || typeof window.gtag !== "function") return;
      const area = AREAS.find(([sel]) => el.closest(sel))?.[1] || "其他";
      const label = (el.getAttribute("aria-label") || el.textContent || el.querySelector("img")?.alt || "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 40);
      window.gtag("event", "cta_click", {
        cta_label: label || "(無文字)",
        cta_area: area,
        link_url: el.getAttribute("href") || "",
      });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
