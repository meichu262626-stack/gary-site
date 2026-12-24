"use client";

import { useRef, useState } from "react";
import { ACTIVITY, bowlText, calc, LIMITS } from "../lib/calorie";

const FIELDS = [
  { key: "age", label: "年齡", unit: "歲", eg: "30" },
  { key: "height", label: "身高", unit: "公分", eg: "160" },
  { key: "weight", label: "體重", unit: "公斤", eg: "60" },
];
const kcal = (n) => n.toLocaleString("en-US");
const range = ([a, b]) => (a === b ? `${a}` : `${a}～${b}`);

// 輸入身高體重，馬上算一天抓多少。只在自己的手機裡算，不會傳出去
export default function CalorieCalc() {
  const [f, setF] = useState({ sex: "f", age: "", height: "", weight: "", act: "sit" });
  const [r, setR] = useState(null);
  const [err, setErr] = useState("");
  const out = useRef(null);
  const set = (k) => (e) => setF((o) => ({ ...o, [k]: e.target.value }));

  const go = (e) => {
    e.preventDefault();
    const v = Object.fromEntries(FIELDS.map(({ key }) => [key, parseFloat(f[key])]));
    const bad = FIELDS.find(({ key }) => !(v[key] >= LIMITS[key][0] && v[key] <= LIMITS[key][1]));
    if (v.age < LIMITS.age[0]) return setR(null), setErr("還沒 18 歲的人還在長，先不要自己算熱量減肥，請爸媽陪你問醫師或營養師。");
    if (bad) return setR(null), setErr(`${bad.label}請填 ${LIMITS[bad.key][0]}～${LIMITS[bad.key][1]} 的數字（${bad.unit}）。`);
    setErr("");
    setR({ ...calc({ sex: f.sex, act: f.act, ...v }), old: v.age >= 65 });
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
          <legend>平常的活動量</legend>
          {ACTIVITY.map((a) => (
            <label key={a.key}>
              <input type="radio" name="act" value={a.key} checked={f.act === a.key} onChange={set("act")} />
              <span>{a.text}<small>{a.hint}</small></span>
            </label>
          ))}
        </fieldset>
        <button type="submit" className="calc-go">算一算</button>
        <p className="calc-err" role="alert">{err}</p>
      </form>

      <div ref={out} aria-live="polite">
        {r && (
          <div className="calc-out">
            {r.thin ? (
              <>
                <p className="calc-top">你的體重偏輕，先不用減</p>
                <p className="calc-big">{kcal(r.keep)}<small>大卡</small></p>
                <p className="calc-note">一天吃到這個量，體重才不會再往下掉。想要線條，先從重量訓練和吃夠蛋白質開始。</p>
              </>
            ) : (
              <>
                <p className="calc-top">減肥，一天先抓</p>
                <p className="calc-big">
                  {r.high - r.low < 100 ? kcal(r.low) : `${kcal(r.low)}～${kcal(r.high)}`}<small>大卡{r.high - r.low < 100 ? "左右" : ""}</small>
                </p>
                <p className="calc-note">
                  {r.tight
                    ? "這是你的底線，不要再往下壓。想瘦快一點，每天多走路、加一點重量訓練比較有用。"
                    : <>分成三餐，<span className="nb">一餐大約 {kcal(r.meal)} 大卡，</span><span className="nb">水果和鮮奶也算在裡面。</span></>}
                </p>
                <ul className="calc-day">
                  <li><b>蛋白質</b><span>{range(r.protein)} 公克<small>一餐 {range(r.proteinMeal)} 公克</small></span></li>
                  <li><b>飯</b><span>{bowlText(r.rice)}<small>飯、麵、地瓜、吐司加起來</small></span></li>
                  <li><b>青菜</b><span>{r.veg} 份以上<small>一份煮熟大約大半碗</small></span></li>
                  <li><b>水果</b><span>{r.fruit} 份<small>一份大約一個拳頭</small></span></li>
                </ul>
              </>
            )}
            <dl className="calc-more">
              <div><dt>BMI</dt><dd>{r.bmi.toFixed(1)}（{r.level}）</dd></div>
              <div><dt>這個身高的正常體重</dt><dd>{r.normal[0]}～{r.normal[1]} 公斤</dd></div>
              <div><dt>基礎代謝率（BMR）</dt><dd>{kcal(r.bmr)} 大卡</dd></div>
              <div><dt>一天大約用掉（TDEE）</dt><dd>{kcal(r.tdee)} 大卡</dd></div>
            </dl>
            {!r.thin && r.bmi < 24 && <p className="calc-tip">你的體重在正常範圍，慢慢瘦就好，不用餓。</p>}
            {r.old && <p className="calc-tip">65 歲以上想減重，先問醫師或營養師，肌肉才不會跟著掉。</p>}
          </div>
        )}
      </div>
    </div>
  );
}
