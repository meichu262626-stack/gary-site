// 文章內文：只支援用得到的寫法（小標題、清單、表格、粗體、連結、圖片）
import Link from "next/link";
import NiceText from "./NiceText";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";

function inline(text) {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g).map((s, i) => {
    const b = s.match(/^\*\*(.+)\*\*$/);
    if (b) return <strong key={i}>{b[1]}</strong>;
    const l = s.match(/^\[(.+)\]\((https?:\/\/.+)\)$/);
    if (l)
      return (
        <a key={i} href={l[2]} target="_blank" rel="noopener noreferrer">
          {l[1]}
        </a>
      );
    const own = s.match(/^\[(.+)\]\((\/[a-z0-9/-]*)\)$/);
    if (own) return <Link key={i} href={own[2]}>{own[1]}</Link>;
    return <NiceText key={i} text={s} />;
  });
}

// 數字欄縮窄靠右，把寬度留給食物名稱；「熱量（大卡）」的單位排到第二行
const isNum = (c) => /^([\d.,～]+|—|看包裝)$/.test(c);

// 換行只在指定的符號前後斷，不把詞切成兩半（5 欄的窄表：空格和頓號後面斷）
const chunks = (text, at) => {
  const parts = text.split(at);
  return parts.length < 2 ? inline(text) : parts.map((t, i) => <span key={i} className="chunk">{inline(t)}</span>);
};

function Head({ text }) {
  const m = text.match(/^(.+)（(.+)）$/);
  if (!m) return text;
  return (
    <>
      {m[1]}
      <small>{m[2]}</small>
    </>
  );
}

const cells = (row) => row.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());

export default function Markdown({ text }) {
  const lines = text.split("\n");
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) {
      i++;
    } else if (/^#{1,3} /.test(line)) {
      const Tag = line.startsWith("### ") ? "h3" : "h2";
      out.push(<Tag key={i}>{chunks(line.replace(/^#+ /, ""), /(?<=，)/)}</Tag>);
      i++;
    } else if (line.startsWith("|")) {
      const rows = [];
      const key = i;
      while (i < lines.length && lines[i].trim().startsWith("|")) rows.push(lines[i++].trim());
      const head = cells(rows[0]);
      const body = rows.slice(1).filter((r) => !/^\|[\s:|-]+\|$/.test(r)).map(cells);
      const num = head.map((_, j) => body.every((r) => isNum(r[j])));
      const short = head.map((_, j) => !num[j] && body.every((r) => r[j].length <= 5));
      const cls = (j) => (num[j] ? "num" : short[j] ? "short" : undefined);
      out.push(
        <div className={head.length > 4 ? "art-table tight" : "art-table"} key={key}>
          <table>
            <thead>
              <tr>{head.map((c, j) => <th key={j} className={cls(j)}><Head text={c} /></th>)}</tr>
            </thead>
            <tbody>
              {body.map((r, k) => (
                <tr key={k}>{r.map((c, j) => <td key={j} className={cls(j)}>{chunks(c, head.length > 4 ? /(?<=[ 、])/ : /(?=＋|（)|(?<=，)/)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    } else if (/^([-*]|\d+\.) /.test(line)) {
      const Tag = /^\d/.test(line) ? "ol" : "ul";
      const items = [];
      const key = i;
      while (i < lines.length && /^([-*]|\d+\.) /.test(lines[i].trim())) items.push(lines[i++].trim().replace(/^([-*]|\d+\.) /, ""));
      out.push(<Tag key={key}>{items.map((t, j) => <li key={j}>{inline(t)}</li>)}</Tag>);
    } else if (/^!\[/.test(line)) {
      const m = line.match(/^!\[(.*?)\]\((.+?)\)/);
      out.push(<img key={i} src={m[2].startsWith("/") ? BASE + m[2] : m[2]} alt={m[1]} loading="lazy" decoding="async" />);
      i++;
    } else {
      const para = [];
      const key = i;
      while (i < lines.length && lines[i].trim() && !/^(#{1,3} |\||[-*] |\d+\. |!\[)/.test(lines[i].trim())) para.push(lines[i++].trim());
      if (!para.length) para.push(lines[i++].trim());
      out.push(<p key={key}>{para.map((t, j) => <span key={j}>{j > 0 && <br />}{inline(t)}</span>)}</p>);
    }
  }
  return <div className="art-body">{out}</div>;
}
