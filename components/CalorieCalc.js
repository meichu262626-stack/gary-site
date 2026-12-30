"use client";

import { useRef, useState } from "react";
import { ACTIVITY, bowlText, calc, LIMITS } from "../lib/calorie";

const FIELDS = [
  { key: "age", label: "年齡", unit: "歲", eg: "30" },
  { key: "height", label: "身高", unit: "公分", eg: "160" },
  { key: "weight", label: "體重", unit: "公斤", eg: "60" },
];
const kcal = (n) => n.toLocaleString("en-US");
const TOP = { light: "你的體重偏輕，先不用減", slim: "你的體重已經偏瘦，先不用減", senior: "你的體重剛好，先不用減", small: "你一天用掉的不多，不用再少吃" };
const NOTE = {
  light: (k) => `一天至少吃到 ${k} 大卡，再多一點更好。想要線條，先從重量訓練和吃夠蛋白質開始。`,
  slim: (k) => `一天吃到 ${k} 大卡，把體重顧好。想要線條，先從重量訓練和吃夠蛋白質開始。`,
  senior: (k) => `一天吃到 ${k} 大卡左右，先把蛋白質吃夠，肌肉比體重重要。`,
  small: (k) => `先吃到 ${k} 大卡。想瘦，靠每天多走路，加一點重量訓練。`,
};

// 輸入身高體重，馬上算一天抓多少。只在自己的手機裡算，不會傳出去
export default function CalorieCalc({ line }) {
  const [f, setF] = useState({ sex: "f", age: "", height: "", weight: "", act: "sit" });
  const [r, setR] = useState(null);
  const [err, setErr] = useState("");
  const out = useRef(null);
  const set = (k) => (e) => {
    setF((o) => ({ ...o, [k]: e.target.value }));
    setR(null); // 改了資料，舊的結果就收起來
  };

  const go = (e) => {
    e.preventDefault();
    const v = Object.fromEntries(FIELDS.map(({ key }) => [key, parseFloat(f[key])]));
    const bad = FIELDS.find(({ key }) => !(v[key] >= LIMITS[key][0] && v[key] <= LIMITS[key][1]));
    if (v.age < LIMITS.age[0]) return setR(null), setErr("還沒 18 歲的人還在長，先不要自己算熱量減肥，請爸媽陪你問醫師或營養師。");
    if (v.age > LIMITS.age[1]) return setR(null), setErr("80 歲以上先不要自己減，先問醫師或營養師。");
    if (bad) return setR(null), setErr(`${bad.label}請填 ${LIMITS[bad.key][0]}～${LIMITS[bad.key][1]} 的數字（${bad.unit}）。`);
    setErr("");
    setR({ ...calc({ sex: f.sex, act: f.act, ...v }), me: [[f.sex === "m" ? "男生" : "女生", `${v.age} 歲`, `${v.height} 公分`, `${v.weight} 公斤`].join("・"), ACTIVITY.find((a) => a.key === f.act).text] });
    setTimeout(() => out.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };

  return (
    <div className="calc">
      <form onSubmit={go} noValidate>
        <fieldset className="calc-sex">
          <legend>性別</legend>
          {[["f", "女生"], ["m", "男生"]].map(([k, t]) => (
            <label key={k}>
              <input type="radio" name="sex" value={k} checked={f.sex === k} onChange={set("sex")} />
              <span>{t}</span>
            </label>
          ))}
        </fieldset>
        <div className="calc-nums">
          {FIELDS.map(({ key, label, unit, eg }) => (
            <label key={key}>
              <span>{label}<small>（{unit}）</small></span>
              <input inputMode="decimal" autoComplete="off" placeholder={eg} value={f[key]} onChange={set(key)} />
            </label>
          ))}
        </div>
        <fieldset className="calc-act">
          <legend>平常的活動量<small>（拿不定就選少的）</small></legend>
          {ACTIVITY.map((a) => (
            <label key={a.key}>
              <input type="radio" name="act" value={a.key} checked={f.act === a.key} onChange={set("act")} />
              <span>{a.text}<small>{a.hint}</small></span>
            </label>
          ))}
        </fieldset>
        <p className="calc-care">懷孕、哺乳、有慢性病、正在用藥、未滿 18 歲、常常吃到停不下來的人，不要照這個數字減，先問醫師或營養師。</p>
        <button type="submit" className="calc-go">算一算</button>
        <p className="calc-err" role="alert">{err}</p>
      </form>

      <div ref={out} aria-live="polite">
        {r && (
          <div className="calc-out">
            <p className="calc-me"><span className="nb">{r.me[0]}</span> <span className="nb">{r.me[1]}</span></p>
            {r.bmi >= 30 && <p className="calc-tip"><span className="nb">體重要填公斤。</span><span className="nb">填的是台斤，</span><span className="nb">先乘 0.6 再算一次。</span></p>}
            {r.bmi >= 35 && <p className="calc-tip">開始減之前，先給醫師看過。</p>}
            {r.old && <p className="calc-tip">{r.stay === "light" ? "65 歲以上體重偏輕，先給醫師看一下。" : "65 歲以上想減重，先問醫師或營養師，肌肉才不會跟著掉。"}</p>}
            {r.stay ? (
              <>
                <p className="calc-top">{TOP[r.stay]}</p>
                <p className="calc-big">{kcal(r.keep)}<small>大卡</small></p>
                <p className="calc-note">{r.stay === "light" && r.old ? `一天至少吃到 ${kcal(r.keep)} 大卡，再多一點更好。` : NOTE[r.stay](kcal(r.keep))}</p>
              </>
            ) : (
              <>
                <p className="calc-top">減肥，一天先抓</p>
                <p className="calc-big">
                  {r.high - r.low < 100 ? kcal(r.low) : `${kcal(r.low)}～${kcal(r.high)}`}<small>大卡{r.high - r.low < 100 ? "左右" : ""}</small>
                </p>
                <p className="calc-note">
                  分成三餐，<span className="nb">一餐大約 {kcal(r.meal)} 大卡，</span><span className="nb">水果、飲料和炒菜的油都算在裡面。</span>
                  {r.tight && <>這是你的底線，不要再往下壓。想瘦快一點，每天多走路、加一點重量訓練比較有用。</>}
                </p>
              </>
            )}
            <p className="calc-total">一天總共吃這些</p>
            <ul className="calc-day">
              <li><b>蛋白質</b><span>{r.protein} 公克以上<small>一餐 {r.proteinMeal} 公克</small></span></li>
              <li><b>飯</b><span>{bowlText(r.rice)}<small><span className="nb">半碗飯可以換成</span><span className="nb">1 碗麵、</span><span className="nb">1 條小地瓜或</span><span className="nb">2 片薄吐司</span></small></span></li>
              <li><b>青菜</b><span>{r.veg} 份以上<small>一份煮熟大約大半碗</small></span></li>
              <li><b>水果</b><span>{r.fruit} 份<small>一份大約一個拳頭</small></span></li>
            </ul>
            <p className="calc-note"><span className="nb">蛋白質不是肉的重量：</span><span className="nb">一顆蛋約 7 公克，</span><span className="nb">100 公克雞胸肉約 23 公克。</span>{!r.stay && <span className="nb">想吃更多，選雞胸、魚、蝦，飯少半碗。</span>}</p>
            {r.goal > 0 && <p className="calc-tip">第一個目標先抓 5%，也就是先少 {r.goal} 公斤。</p>}
            <dl className="calc-more">
              <div><dt>BMI</dt><dd>{r.bmi.toFixed(1)}（{r.level}）</dd></div>
              <div><dt>這個身高的正常體重</dt><dd>{r.normal[0]}～{r.normal[1]} 公斤</dd></div>
              <div><dt>基礎代謝率（BMR）</dt><dd>{kcal(r.bmr)} 大卡</dd></div>
              <div><dt>一天大約用掉（TDEE）</dt><dd>{kcal(r.tdee)} 大卡</dd></div>
            </dl>
            {!r.stay && r.bmi < 24 && <p className="calc-tip">你的體重在正常範圍，慢慢瘦就好，不用餓。</p>}
          </div>
        )}
      </div>
      {!r?.stay && (
        <>
          <a href={line} className="art-line" target="_blank" rel="noopener noreferrer">
            知道要吃多少了，加 LINE 領減脂菜單
          </a>
          <p className="calc-line">加入後傳「菜單」，領 22 頁減脂菜單：點連結填信箱，檔案寄給你。菜單一天大約 1,400 多大卡，跟你的數字不同，就用飯加減，半碗大約 150 大卡。</p>
        </>
      )}
    </div>
  );
}
