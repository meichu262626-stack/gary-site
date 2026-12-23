"use client";

import { useState } from "react";

// 先只顯示封面圖，點了才載入 Instagram（IG 的程式很大，約 1MB，會拖慢整頁）
export default function IgVideo({ code, title, cover }) {
  const [on, setOn] = useState(false);
  if (on) {
    return (
      <div className="igv-frame">
        <iframe src={`https://www.instagram.com/reel/${code}/embed/`} title={title || "Instagram 影片"} allowFullScreen />
      </div>
    );
  }
  return (
    <button type="button" className="igv-cover" onClick={() => setOn(true)} aria-label={`播放影片：${title || ""}`}>
      <img src={cover} alt="" loading="lazy" decoding="async" />
      <span className="igv-play">▶</span>
    </button>
  );
}
