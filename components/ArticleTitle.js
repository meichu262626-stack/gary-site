import { words } from "../lib/words";

// 文章標題：在「？」「：」後面斷行，一個詞不會被拆成兩行
export default function ArticleTitle({ text }) {
  return text.split(/(?<=[？：])/).map((part, i) => (
    <span key={i} className="art-title-part">
      {words(part).map((t, j) => (t.length > 1 ? <span key={j} className="nowrap">{t}</span> : t))}
    </span>
  ));
}
