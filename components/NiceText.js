// 換行好看一點：「367 大卡」不拆成兩行，最後一行不會只剩一個字，常用的詞不切成兩半
const KEEP = /(減脂菜單。?|外食菜單。?|無加糖|希臘式優格|優格|科克蘭|冷凍|零脂|鮭魚排|高麗菜絲?。?|鴻喜菇|冰烤地瓜|澱粉|每日精選|英式紅茶|冰搖紅茶|烏龍茶|花草茶|密斯朵|三明治|\d[\d.,～]* ?(?:大卡|公克|毫升|公斤|杯|組|頁|顆|家|瓶)[，。、：]?|[\u4e00-\u9fff]{3}[。：]?$)/;

export default function NiceText({ text }) {
  return text.split(KEEP).map((t, i) => (i % 2 ? <span key={i} className="nowrap">{t}</span> : t));
}
