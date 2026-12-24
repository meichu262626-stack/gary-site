// 文章標題：在「？」後面斷行，「7-11」不會被拆成兩行
export default function ArticleTitle({ text }) {
  return text.split(/(?<=？)/).map((part, i) => (
    <span key={i} className="art-title-part">
      {part.split(/(7-11)/).map((t, j) => (t === "7-11" ? <span key={j} className="nowrap">{t}</span> : t))}
    </span>
  ));
}
