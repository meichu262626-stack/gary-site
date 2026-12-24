// 換行好看一點：「367 大卡」不拆成兩行，最後一行不會只剩一個字
const KEEP = /(\d[\d.,～]* ?(?:大卡|公克|毫升|公斤|杯|組|頁|顆|家|瓶)[，。、：]?|[\u4e00-\u9fff]{3}[。：]?$)/;

export default function NiceText({ text }) {
  return text.split(KEEP).map((t, i) => (i % 2 ? <span key={i} className="nowrap">{t}</span> : t));
}
