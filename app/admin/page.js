"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import seed from "../../data/site.json";

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// 每個區塊類型的中文名稱
const TYPE_NAMES = {
  hero: "開頭大字", stats: "數字列", resources: "免費資源", igembed: "IG 影片", quotes: "學員好評",
  title: "文字", divider: "分隔線", banner: "橫幅圖片", square: "方形圖片", double: "兩張圖片",
  list: "按鈕／問答", integrations: "社群卡片", collection: "資源卡片",
};
// 可以直接改的欄位
const FIELD_NAMES = {
  title: "標題", sub: "副標", text: "文字", html: "文字（含格式）", description: "說明",
  url: "連結", num: "數字", label: "小字", name: "名字", stage: "階段", note: "備註", code: "IG 影片代碼",
};
const MULTILINE = new Set(["text", "html", "description", "sub"]);

function Field({ k, value, onChange }) {
  const label = FIELD_NAMES[k] || k;
  const big = MULTILINE.has(k) || value.length > 40;
  return (
    <label className="adm-field">
      <span>{label}</span>
      {big ? (
        <textarea value={value} rows={Math.min(8, Math.max(2, value.split("\n").length + 1))} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input value={value} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  );
}

// 上傳前先在瀏覽器縮成最寬 1200、轉 WebP，手機拍的大照片也不會拖慢網站
async function shrink(file) {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / img.width);
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * scale);
  c.height = Math.round(img.height * scale);
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  return await new Promise((r) => c.toBlob(r, "image/webp", 0.82));
}

function ImageField({ value, onChange, sb }) {
  const [busy, setBusy] = useState("");
  const upload = async (file) => {
    if (!file || !sb) return setBusy(sb ? "" : "試看模式不能上傳");
    setBusy("上傳中…");
    try {
      const blob = await shrink(file);
      const path = `uploads/${Date.now()}.webp`;
      const { error } = await sb.storage.from("site-images").upload(path, blob, { contentType: "image/webp" });
      if (error) throw error;
      onChange(sb.storage.from("site-images").getPublicUrl(path).data.publicUrl);
      setBusy("換好了，記得按存檔");
    } catch (e) {
      setBusy("上傳失敗：" + (e.message || e));
    }
  };
  return (
    <div className="adm-field">
      <span>圖片</span>
      {value && <img src={value} alt="" className="adm-thumb" />}
      <input type="file" accept="image/*" onChange={(e) => upload(e.target.files?.[0])} />
      {busy && <small className="adm-msg">{busy}</small>}
    </div>
  );
}

// 把一個物件裡可以改的文字欄位攤開來
function Editable({ obj, onChange, sb }) {
  return (
    <>
      {Object.entries(obj).map(([k, v]) => {
        if ((k === "image" || k === "avatar" || k === "cover") && typeof v === "string") {
          return <ImageField key={k} value={v} sb={sb} onChange={(nv) => onChange({ ...obj, [k]: nv })} />;
        }
        if (typeof v === "string" && FIELD_NAMES[k]) {
          return <Field key={k} k={k} value={v} onChange={(nv) => onChange({ ...obj, [k]: nv })} />;
        }
        if (k === "items" && Array.isArray(v)) {
          return (
            <div key={k} className="adm-items">
              {v.map((it, i) => (
                <div key={i} className="adm-item">
                  <div className="adm-item-head">
                    第 {i + 1} 項
                    <button type="button" onClick={() => onChange({ ...obj, items: v.filter((_, j) => j !== i) })}>刪除這項</button>
                  </div>
                  <Editable obj={it} sb={sb} onChange={(ni) => onChange({ ...obj, items: v.map((x, j) => (j === i ? ni : x)) })} />
                </div>
              ))}
              {v.length > 0 && (
                <button type="button" onClick={() => onChange({ ...obj, items: [...v, structuredClone(v[v.length - 1])] })}>
                  ＋ 複製最後一項
                </button>
              )}
            </div>
          );
        }
        return null;
      })}
    </>
  );
}

function BlockList({ blocks, setBlocks, sb }) {
  const move = (i, d) => {
    const j = i + d;
    if (j < 0 || j >= blocks.length) return;
    const n = [...blocks];
    [n[i], n[j]] = [n[j], n[i]];
    setBlocks(n);
  };
  return blocks.map((b, i) => (
    <details key={b.id} className="adm-block">
      <summary>
        <b>{i + 1}. {TYPE_NAMES[b.type] || b.type}</b>
        <span className="adm-preview">{(b.title || b.text || b.items?.[0]?.text || "").toString().replace(/<[^>]+>/g, "").slice(0, 24)}</span>
      </summary>
      <div className="adm-tools">
        <button type="button" onClick={() => move(i, -1)}>↑ 上移</button>
        <button type="button" onClick={() => move(i, 1)}>↓ 下移</button>
        <button type="button" onClick={() => confirm("確定刪除這個區塊？存檔前都還能按「放棄修改」") && setBlocks(blocks.filter((_, j) => j !== i))}>刪除區塊</button>
      </div>
      <Editable obj={b} sb={sb} onChange={(nb) => setBlocks(blocks.map((x, j) => (j === i ? nb : x)))} />
    </details>
  ));
}

export default function Admin() {
  const sb = useMemo(() => (URL_ && KEY ? createClient(URL_, KEY) : null), []);
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [data, setData] = useState(null);
  const [orig, setOrig] = useState(null);
  const [tab, setTab] = useState("home");

  const [demo, setDemo] = useState(false);
  useEffect(() => {
    if (process.env.NODE_ENV === "development" && location.search.includes("demo")) setDemo(true);
  }, []);
  useEffect(() => {
    if (demo) {
      setData(structuredClone(seed));
      setOrig(structuredClone(seed));
      setMsg("本機試看模式：不會存檔");
      return;
    }
    if (!sb) return;
    sb.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, [sb, demo]);

  useEffect(() => {
    if (!sb || !session) return;
    sb.from("site_content").select("data").eq("id", "site").maybeSingle().then(({ data: row, error }) => {
      if (error) return setMsg("讀取失敗：" + error.message);
      const d = row?.data || seed;
      if (!row) setMsg("資料庫還沒有內容，先載入目前網站的內容，按「存檔」就會寫進去。");
      setData(structuredClone(d));
      setOrig(structuredClone(d));
    });
  }, [sb, session]);

  if (!sb && !demo) {
    return (
      <div className="adm"><h1>網站後台</h1><p>還沒接上資料庫（要先在 Railway 設定 Supabase 的網址和公開金鑰）。</p></div>
    );
  }

  if (!session && !demo) {
    return (
      <div className="adm">
        <h1>網站後台登入</h1>
        <p>輸入信箱，會收到一封登入連結信，點了就登入。</p>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="你的信箱" />
        <button
          type="button"
          onClick={async () => {
            const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.href } });
            setMsg(error ? "寄送失敗：" + error.message : "登入信寄出了，去信箱點連結。");
          }}
        >
          寄登入信
        </button>
        {msg && <p className="adm-msg">{msg}</p>}
      </div>
    );
  }

  if (!data) return <div className="adm"><p>載入中…</p>{msg && <p className="adm-msg">{msg}</p>}</div>;

  const dirty = JSON.stringify(data) !== JSON.stringify(orig);
  const save = async () => {
    if (demo) return setMsg("試看模式不會存檔");
    setMsg("存檔中…");
    const { error } = await sb.from("site_content").upsert({ id: "site", data });
    if (error) return setMsg("存檔失敗：" + error.message + "（是不是還沒把你設成管理員？）");
    setOrig(structuredClone(data));
    setMsg("存好了！網站大約 1 分鐘內會更新。");
  };

  return (
    <div className="adm">
      <style>{`.bottom-bar{display:none}`}</style>
      <div className="adm-bar">
        <b>網站後台</b>
        <span>{dirty ? "有修改還沒存" : "已存檔"}</span>
        <button type="button" disabled={!dirty} onClick={() => setData(structuredClone(orig))}>放棄修改</button>
        <button type="button" className="adm-save" disabled={!dirty} onClick={save}>存檔</button>
        {sb && <button type="button" onClick={() => sb.auth.signOut()}>登出</button>}
      </div>
      {msg && <p className="adm-msg">{msg}</p>}

      <div className="adm-tabs">
        <button type="button" className={tab === "home" ? "on" : ""} onClick={() => setTab("home")}>首頁</button>
        {data.pages.map((p) => (
          <button key={p.slug} type="button" className={tab === p.slug ? "on" : ""} onClick={() => setTab(p.slug)}>{p.title}</button>
        ))}
        <button type="button" className={tab === "profile" ? "on" : ""} onClick={() => setTab("profile")}>名字與簡介</button>
      </div>

      {tab === "profile" && (
        <div className="adm-block open">
          <Field k="name" value={data.profile.name} onChange={(v) => setData({ ...data, profile: { ...data.profile, name: v } })} />
          <Field k="description" value={data.profile.description} onChange={(v) => setData({ ...data, profile: { ...data.profile, description: v } })} />
          <ImageField value={data.profile.avatar} sb={sb} onChange={(v) => setData({ ...data, profile: { ...data.profile, avatar: v } })} />
          <Field k="title" value={data.profile.seoTitle} onChange={(v) => setData({ ...data, profile: { ...data.profile, seoTitle: v } })} />
        </div>
      )}
      {tab === "home" && <BlockList sb={sb} blocks={data.blocks} setBlocks={(b) => setData({ ...data, blocks: b })} />}
      {data.pages.map((p, pi) =>
        tab === p.slug ? (
          <BlockList
            sb={sb}
            key={p.slug}
            blocks={p.blocks}
            setBlocks={(b) => setData({ ...data, pages: data.pages.map((x, j) => (j === pi ? { ...x, blocks: b } : x)) })}
          />
        ) : null
      )}
    </div>
  );
}
