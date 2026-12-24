// 標題斷詞：一個詞不會被拆成兩行（「最低」「7-11」「12 杯」）。文章標題和分享圖共用
const KEEP = /7-11|50嵐|雞里肌|全聯|好市多|麥味登|星巴克|八方雲集|麥當勞|減脂|必買|熱量表|幾大卡|點法|無糖|抗發炎|\d[\d,]* ?(?:大卡|杯|組|款|種|天|顆|份)/g;
const seg = new Intl.Segmenter("zh-TW", { granularity: "word" });

export function words(text) {
  const out = [];
  let last = 0;
  const cut = (s) => {
    for (const { segment } of seg.segment(s)) {
      if (out.length && segment === "的是") { out[out.length - 1] += "的"; out.push("是"); }
      else if (out.length && /^[，、。？！：；」）的嗎呢]$/.test(segment)) out[out.length - 1] += segment;
      else out.push(segment);
    }
  };
  for (const m of text.matchAll(KEEP)) {
    cut(text.slice(last, m.index));
    out.push(m[0]);
    last = m.index + m[0].length;
  }
  cut(text.slice(last));
  return out;
}
