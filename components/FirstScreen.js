import { Icon } from "./icons";
import HeaderButtons from "./HeaderButtons";
import { consultLink } from "../lib/content";

// 首頁第一屏：先講幫誰解決什麼，接著放按鈕，資格放後面。主按鈕是加 LINE（總指揮部 12-24 定）
export function FirstScreen({ site }) {
  const { profile, blocks } = site;
  const hero = blocks.find((b) => b.type === "hero");
  const stats = blocks.find((b) => b.type === "stats");
  const consultUrl = consultLink(site);
  return (
    <div className="fs">
      <div className="fs-photo">
        <img src={profile.avatar} alt={profile.name} fetchPriority="high" />
      </div>
      <h1 className="fs-name">{profile.name}</h1>
      <h2 className="fs-title">{hero.title}</h2>
      <p className="fs-who">{hero.who}</p>
      <p className="fs-sub">{hero.sub}</p>
      <a href={hero.cta.url} className="fs-main" target="_blank" rel="noopener noreferrer">
        {hero.cta.text}
      </a>
      {hero.cta.note && <p className="fs-how">{hero.cta.note}</p>}
      {consultUrl && (
        <a href={consultUrl} className="fs-second" target="_blank" rel="noopener noreferrer">
          想直接聊？預約免費諮詢
        </a>
      )}
      {stats && (
        <>
          {stats.note && <p className="fs-trust">✓ {stats.note}</p>}
          <div className="stats fs-stats">
            {stats.items.map((it, i) => (
              <div key={i} className="stat">
                <div className="stat-num">{it.num}</div>
                <div className="stat-label">{it.label}</div>
              </div>
            ))}
          </div>
        </>
      )}
      <p className="profile-desc fs-desc">{profile.description}</p>
    </div>
  );
}

// 社群、分享、QR、收藏放在頁面最下面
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
