import { words } from "../lib/words";

// 文章標題：在「？」「：」後面斷行；放不下的時候先在「，」後面換行；一個詞不會被拆成兩行
export default function ArticleTitle({ text }) {
  return text.split(/(?<=[？：])/).map((part, i) => (
    <span key={i} className="art-title-part">
      {part.split(/(?<=，)/).map((clause, k) => (
        <span key={k} className="art-title-clause">
          {words(clause).map((t, j) => (t.length > 1 ? <span key={j} className="nowrap">{t}</span> : t))}
        </span>
      ))}
    </span>
  ));
}
