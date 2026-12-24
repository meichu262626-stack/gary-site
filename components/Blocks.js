import Link from "next/link";
import { Icon, InstagramWordmark } from "./icons";
import Reveal from "./Reveal";
import IgVideo from "./IgVideo";
import ArticleTitle from "./ArticleTitle";
import NiceText from "./NiceText";
import { getArticles } from "../lib/articles";

const TITLE_SIZES = { sm: "t-sm", md: "t-md", lg: "t-lg", xl: "t-xl" };

function colorOf(color) {
  if (!color) return "var(--theme)";
  if (color === "bright") return "#f0f0f0";
  return color;
}

function MaybeLink({ url, className, children, style }) {
  if (!url) return <div className={className} style={style}>{children}</div>;
  if (!/^https?:/.test(url)) {
    return (
      <Link href={url} className={className} style={style}>
        {children}
      </Link>
    );
  }
  return (
    <a href={url} className={className} style={style} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

function TitleBlock({ b }) {
  if (b.html !== undefined) {
    return (
      <h2 className="rich">
        <div className={b.headerFill === "transparent" ? "rich-box" : "rich-box filled"}>
          <div className="rich-inner" dangerouslySetInnerHTML={{ __html: b.html }} />
        </div>
      </h2>
    );
  }
  return (
    <h2
      className={`title ${TITLE_SIZES[b.size] || "t-md"}`}
      style={{ color: colorOf(b.color), textAlign: b.align || "center", fontWeight: b.bold ? 700 : 400 }}
    >
      {b.text}
    </h2>
  );
}

function DividerBlock({ b }) {
  return (
    <div
      className="divider"
      style={{ borderBottom: `${b.borderWidth} ${b.variant} ${b.color || "var(--theme)"}` }}
    />
  );
}

function ImageBlock({ b }) {
  const ratio = b.type === "banner" ? "2 / 1" : "1 / 1";
  const cols = b.type === "double" ? 2 : 1;
  return (
    <section>
      <div className="img-grid" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {b.items.map((it, i) => (
          <div key={i} className="img-cell">
            <div className="block-item img-card">
              <MaybeLink url={it.url} className="img-link">
                <div className="img-clip">
                  <div className="img-ratio" style={{ aspectRatio: ratio }}>
                    <img src={it.image} alt={it.alt || ""} loading="lazy" decoding="async" />
                  </div>
                </div>
                {it.text && (
                  <div className="img-caption">
                    <span>{it.text}</span>
                  </div>
                )}
              </MaybeLink>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function listFontClass(size, text) {
  if (size === "lg") return text.length > 10 ? "l-lg-long" : "l-lg";
  return "l-sm";
}

function ListBlock({ b }) {
  return (
    <section>
      <div className="list">
        {b.items.map((it, i) => {
          const cls = `list-btn ${listFontClass(b.size, it.text)} ${b.size === "lg" ? "pad-lg" : ""} ${
            it.animation === "pulse" ? "pulse-soft" : ""
          } ${it.role ? "solid" : ""}`;
          const inner = (
            <>
              {it.icon && (
                <div className="list-icon">
                  <Icon name={it.icon} size={b.size === "lg" && it.text.length <= 10 ? 40 : 32} />
                </div>
              )}
              <span className="list-text">
                {it.text}
                {b.withDescription && it.description && <span className="list-desc">{it.description}</span>}
              </span>
            </>
          );
          return (
            <div key={i}>
              {it.url ? (
                <a href={it.url} className={cls} target="_blank" rel="noopener noreferrer">
                  {inner}
                </a>
              ) : b.withDescription && it.description ? (
                <details className={cls} open={i === 0}>
                  <summary className="list-text">{it.text}</summary>
                  <span className="list-desc">{it.description}</span>
                </details>
              ) : (
                <button type="button" className={cls}>
                  {inner}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function IntegrationBlock({ b, integrations }) {
  const data = integrations[b.platform];
  if (!data) return null;
  const isIg = b.platform === "instagram";
  return (
    <div className="block-item social-card">
      <a href={b.url} target="_blank" rel="noopener noreferrer" className="social-card-link">
        <div className="social-card-top">
          <div className="social-card-logo">{isIg ? <InstagramWordmark /> : <Icon name="threads" size={36} />}</div>
          <span className={isIg ? "follow-btn ig" : "follow-btn"}>Follow</span>
        </div>
        <div className="social-card-body">
          <div className="social-card-left">
            <p className="social-card-label">{isIg ? "Instagram" : "Threads"}</p>
            <div className="social-card-name">{data.title}</div>
            <div className="social-card-avatar">
              <img src={data.avatar} alt={data.title} loading="lazy" decoding="async" />
            </div>
          </div>
          <div className="social-card-right">
            {isIg ? (
              <div className="ig-grid">
                {data.posts.map((p, i) =>
                  p.image ? (
                    <div key={i} className="ig-tile">
                      <img src={p.image} alt="" loading="lazy" decoding="async" />
                    </div>
                  ) : (
                    <div key={i} className="ig-tile skeleton" />
                  )
                )}
              </div>
            ) : (
              <div>
                <span className="chip">threads.net</span>
                <div className="social-card-desc">{data.description}</div>
              </div>
            )}
          </div>
        </div>
        {isIg && <span className="ig-cta">看 IG 作品 →</span>}
      </a>
    </div>
  );
}

function CollectionBlock({ b }) {
  return (
    <section>
      {b.items.map((it, i) => (
        <div key={i} className="collection-card">
          {it.image && (
            <a href={it.url} className="collection-img" target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden="true">
              <img src={it.image} alt="" loading="lazy" decoding="async" />
            </a>
          )}
          <a href={it.url} className="collection-link" target="_blank" rel="noopener noreferrer">
            <span>{it.text}</span>
            <span className="collection-chev">
              <Icon name="chevronRight" size={16} />
            </span>
          </a>
          {it.description !== undefined && (
            <div className="collection-desc" dangerouslySetInnerHTML={{ __html: it.description }} />
          )}
        </div>
      ))}
    </section>
  );
}

function HeroBlock({ b }) {
  return (
    <div className="hero">
      <h2 className="hero-title">{b.title}</h2>
      {b.sub && <p className="hero-sub">{b.sub}</p>}
      {b.cta && (
        <>
          <a href={b.cta.url} className="hero-cta" target="_blank" rel="noopener noreferrer">
            {b.cta.text}
          </a>
          {b.cta.note && <span className="hero-cta-note">{b.cta.note}</span>}
        </>
      )}
    </div>
  );
}

function StatsBlock({ b }) {
  return (
    <>
      <div className="stats">
        {b.items.map((it, i) => (
          <div key={i} className="stat">
            <div className="stat-num">{it.num}</div>
            <div className="stat-label">{it.label}</div>
          </div>
        ))}
      </div>
      {b.note && <p className="stats-note">✓ {b.note}</p>}
    </>
  );
}

function ResourcesBlock({ b }) {
  return (
    <section className="res">
      <div className="res-head">
        <h2 className="res-title">{b.title}</h2>
        {b.more && (
          <MaybeLink url={b.more.url} className="res-more">
            {b.more.text} <Icon name="chevronRight" size={14} />
          </MaybeLink>
        )}
      </div>
      <div className="res-grid">
        {b.items.map((it, i) => (
          <MaybeLink key={i} url={it.url} className="res-card">
            <div className="res-img">
              <img src={it.image} alt="" loading="lazy" decoding="async" />
            </div>
            <span className="res-name">{it.text}</span>
          </MaybeLink>
        ))}
      </div>
    </section>
  );
}

function IgEmbedBlock({ b }) {
  return (
    <section className="igv">
      {b.title && <h2 className="res-title">{b.title}</h2>}
      <IgVideo code={b.code} title={b.title} cover={b.cover} />
    </section>
  );
}

function QuotesBlock({ b }) {
  return (
    <section className="quotes">
      <h2 className="res-title">{b.title}</h2>
      <div className="quote-list">
        {b.items.map((it, i) => (
          <figure key={i} className="quote">
            <div className="quote-score">整體滿意度 {it.score} / 10</div>
            <blockquote>{it.text}</blockquote>
            <figcaption>
              {it.name}・大師班 {it.stage}
            </figcaption>
          </figure>
        ))}
      </div>
      {b.note && <p className="quote-note">{b.note}</p>}
    </section>
  );
}

// 痛點小卡：把一段長文拆成標題、引言、幾張小卡、結論（字都用 Gary 原文）
const PAIN_ICONS = {
  eat: (
    <>
      <circle cx="12" cy="12" r="6.5" />
      <path d="M3 3v5a1.5 1.5 0 0 0 3 0V3M4.5 8v13M21 3c-1.7 1-2.5 3-2.5 6h2.5v12" />
    </>
  ),
  run: (
    <>
      <circle cx="14" cy="4" r="2" />
      <path d="M6 12l3-4 4 1 3 4h3M13 9l-2 5 3 3-1 5M11 14l-3 3H4" />
    </>
  ),
  pill: (
    <>
      <rect x="2.5" y="8" width="19" height="8" rx="4" transform="rotate(-45 12 12)" />
      <path d="M9.2 9.2l5.6 5.6" />
    </>
  ),
  needle: (
    <>
      <path d="M17 3l4 4M19 5l-3 3M16 6l2 2M15 7L6 16l2 2 9-9M8.5 12.5l1.5 1.5M10.5 10.5l1.5 1.5M6 16l-3 5 5-3" />
    </>
  ),
};

function PainBlock({ b }) {
  return (
    <section className="pain">
      <h2 className="pain-title">{b.title}</h2>
      <p className="pain-lead">{b.lead}</p>
      {b.before && <p className="pain-small">{b.before}</p>}
      <div className="pain-grid">
        {b.items.map((it, i) => (
          <div key={i} className="pain-card">
            <svg className="pain-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              {PAIN_ICONS[it.icon]}
            </svg>
            <span className="pain-text">{it.text}</span>
          </div>
        ))}
      </div>
      {b.after && <p className="pain-small">{b.after}</p>}
      <p className="pain-end">{b.conclusion}</p>
    </section>
  );
}

function NoteBlock({ b }) {
  return <p className="note-small">{b.text}</p>;
}

// 首頁的文章入口：放幾篇標題，其他點「看全部」
function ArticlesBlock({ b }) {
  const all = getArticles();
  return (
    <section className="home-art">
      <div className="res-head">
        <h2 className="res-title">{b.title}</h2>
        <Link href="/articles/" className="res-more">
          看全部 <Icon name="chevronRight" size={14} />
        </Link>
      </div>
      {b.slugs.map((slug) => {
        const a = all.find((x) => x.slug === slug);
        if (!a) throw new Error(`首頁文章入口找不到：${slug}`);
        return (
          <Link key={slug} href={`/articles/${slug}/`} className="art-card">
            <strong><ArticleTitle text={a.title} /></strong>
          </Link>
        );
      })}
      {b.tool && (
        <Link href="/calorie/" className="art-card art-tool">
          <strong><ArticleTitle text={b.tool} /></strong>
        </Link>
      )}
    </section>
  );
}

// 諮詢三步驟（字裡的「|」是手機放不下時換行的地方）
function StepsBlock({ b }) {
  return (
    <section className="steps">
      <h3>{b.title}</h3>
      <ol>
        {b.items.map((it, i) => (
          <li key={i}>
            <b aria-hidden="true">{i + 1}</b>
            <div>
              <p>
                {it.text.split("|").flatMap((t, j) => [j ? " " : "", <span key={j} className="chunk">{t}</span>])}
              </p>
              {it.note &&
                (it.url ? (
                  <a href={it.url} target="_blank" rel="noopener noreferrer">
                    {it.note}
                  </a>
                ) : (
                  <small>{it.note}</small>
                ))}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

// 計畫內容三張卡：字用真的文字，手機看得清楚
function PlanBlock({ b }) {
  return (
    <ul className="plan">
      {b.items.map((it) => (
        <li key={it.title}>
          <img src={it.image} alt="" loading="lazy" decoding="async" />
          <div>
            <h3>{it.title}</h3>
            <p><NiceText text={it.text} /></p>
          </div>
        </li>
      ))}
    </ul>
  );
}

// 收起來的區塊：點「看更多」才展開（照片不刪，只是先不佔版面）
function MoreBlock({ b, integrations }) {
  return (
    <details className="more-box">
      <summary className="more-summary">{b.label}</summary>
      <div className="more-inner">
        <Blocks blocks={b.blocks} integrations={integrations} plain />
      </div>
    </details>
  );
}

const RENDERERS = {
  note: NoteBlock,
  more: MoreBlock,
  plan: PlanBlock,
  articles: ArticlesBlock,
  steps: StepsBlock,
  pain: PainBlock,
  quotes: QuotesBlock,
  hero: HeroBlock,
  stats: StatsBlock,
  resources: ResourcesBlock,
  igembed: IgEmbedBlock,
  title: TitleBlock,
  divider: DividerBlock,
  banner: ImageBlock,
  square: ImageBlock,
  double: ImageBlock,
  list: ListBlock,
  integrations: IntegrationBlock,
  collection: CollectionBlock,
};

// 第一屏的開頭重點不淡入，一打開就看得到
const NO_REVEAL = new Set(["hero"]);

export default function Blocks({ blocks, integrations, plain }) {
  return (
    <div className="blocks">
      {blocks.map((b) => {
        const R = RENDERERS[b.type];
        if (!R) return null;
        if (plain || NO_REVEAL.has(b.type)) {
          return (
            <div key={b.id} className="block">
              <R b={b} integrations={integrations} />
            </div>
          );
        }
        return (
          <Reveal key={b.id} className="block">
            <R b={b} integrations={integrations} />
          </Reveal>
        );
      })}
    </div>
  );
}
