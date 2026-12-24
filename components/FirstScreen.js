import { Icon } from "./icons";
import HeaderButtons from "./HeaderButtons";

// 新的第一屏：先講幫誰解決什麼，再放按鈕，資格放後面。
// a = 主按鈕是加 LINE（跟現在一樣），預約放小字；b = 主按鈕是預約諮詢，加 LINE 放小字
export function FirstScreen({ site, variant }) {
  const { profile, blocks } = site;
  const hero = blocks.find((b) => b.type === "hero");
  const stats = blocks.find((b) => b.type === "stats");
  return (
    <div className={`fs fs-${variant}`}>
      <div className="fs-photo">
        <img src={profile.avatar} alt={profile.name} fetchPriority="high" />
      </div>
      <h1 className="fs-name">{profile.name}</h1>
      <h2 className="fs-title">{hero.title}</h2>
      <p className="fs-who">{site.firstScreenWho}</p>
      <p className="fs-sub">{hero.sub}</p>
      {variant === "b" ? (
        <>
          <a href={site.consultUrl} className="fs-main" target="_blank" rel="noopener noreferrer">預約免費諮詢</a>
          <a href={hero.cta.url} className="fs-second" target="_blank" rel="noopener noreferrer">還沒準備好？先加 LINE 領免費減脂資源</a>
        </>
      ) : (
        <>
          <a href={hero.cta.url} className="fs-main fs-green" target="_blank" rel="noopener noreferrer">{hero.cta.text}</a>
          <a href={site.consultUrl} className="fs-second" target="_blank" rel="noopener noreferrer">想直接聊？預約免費諮詢</a>
        </>
      )}
      {stats?.note && <p className="fs-trust">✓ {stats.note}</p>}
      {stats && (
        <div className="stats fs-stats">
          {stats.items.map((it, i) => (
            <div key={i} className="stat">
              <div className="stat-num">{it.num}</div>
              <div className="stat-label">{it.label}</div>
            </div>
          ))}
        </div>
      )}
      <p className="profile-desc fs-desc">{profile.description}</p>
    </div>
  );
}

// 社群、分享、QR、收藏搬到頁面最下面
export function FollowBlock({ site }) {
  const line = site.social.find((s) => s.platform === "line");
  return (
    <section className="follow">
      <h2>追蹤 {site.profile.name}</h2>
      <ul className="social">
        {site.social.map((s) => (
          <li key={s.platform}>
            <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.platform}>
              <Icon name={s.platform} size={24} />
            </a>
          </li>
        ))}
      </ul>
      <HeaderButtons name={site.profile.name} avatar={site.profile.avatar} lineUrl={line?.url} />
    </section>
  );
}
