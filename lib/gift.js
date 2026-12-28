// 文章結尾叫人傳的關鍵字，送什麼、怎麼拿（12-28：外食、菜單收到的是連結，要填信箱）
const MAIL = "點連結填信箱，檔案寄給你";
const GIFTS = {
  外食: { name: "外食菜單", how: MAIL, short: "，填信箱領" },
  菜單: { name: "減脂菜單", how: MAIL, short: "，填信箱領" },
  早餐: { name: "早餐懶人包", how: "直接收到 7 張圖", short: "，直接收到圖" },
};
const END = /^.*官方 LINE，傳「(.+?)」.*$/m;

// 把結尾那句從內文拿出來，放到提醒框下面、按鈕正上方
export function getGift(a) {
  const m = a.body.match(END);
  const g = m && GIFTS[m[1]];
  if (!g) throw new Error(`文章結尾的關鍵字不對：${a.title}`);
  return { key: m[1], ...g, end: m[0], body: a.body.replace(END, "").trim() };
}
