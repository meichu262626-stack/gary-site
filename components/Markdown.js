// 文章內文：只支援用得到的寫法（小標題、清單、表格、粗體、連結、圖片）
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
    return s;
  });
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
      out.push(<Tag key={i}>{inline(line.replace(/^#+ /, ""))}</Tag>);
      i++;
    } else if (line.startsWith("|")) {
      const rows = [];
      const key = i;
      while (i < lines.length && lines[i].trim().startsWith("|")) rows.push(lines[i++].trim());
      const head = cells(rows[0]);
      const body = rows.slice(1).filter((r) => !/^\|[\s:|-]+\|$/.test(r)).map(cells);
      out.push(
        <div className="art-table" key={key}>
          <table>
            <thead>
              <tr>{head.map((c, j) => <th key={j}>{inline(c)}</th>)}</tr>
            </thead>
            <tbody>
              {body.map((r, k) => (
                <tr key={k}>{r.map((c, j) => <td key={j}>{inline(c)}</td>)}</tr>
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
