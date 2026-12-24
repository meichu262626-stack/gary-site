// 減肥一天抓多少大卡。公式和每個數字的出處：個人網站/熱量計算/查核.md
export const ACTIVITY = [
  { key: "sit", x: 1.2, text: "大部分時間坐著", hint: "很少運動" },
  { key: "light", x: 1.375, text: "一週運動 1～2 天", hint: "快走，或工作常站著" },
  { key: "mid", x: 1.55, text: "一週運動 3～5 天", hint: "會流汗的那種" },
  { key: "high", x: 1.725, text: "一週運動 6～7 天", hint: "或工作要搬東西" },
];

// 國民健康署的 BMI 分類
export const BMI_LEVELS = [
  [18.5, "過輕"],
  [24, "正常"],
  [27, "過重"],
  [30, "輕度肥胖"],
  [35, "中度肥胖"],
  [Infinity, "重度肥胖"],
];

// 國民健康署每日飲食指南：一天幾大卡，全穀雜糧抓幾碗
const RICE = [
  [1200, 1.5],
  [1500, 2.5],
  [1800, 3],
  [2000, 3],
  [2200, 3.5],
  [2500, 4],
  [2700, 4],
];

const near = (n, unit) => Math.round(n / unit) * unit;

export function riceBowls(kcal) {
  const k = Math.min(Math.max(kcal, RICE[0][0]), RICE.at(-1)[0]);
  const i = Math.max(1, RICE.findIndex(([x]) => x >= k));
  const [a, b] = [RICE[i - 1], RICE[i]];
  return near(a[1] + ((k - a[0]) / (b[0] - a[0])) * (b[1] - a[1]), 0.5);
}

export const bowlText = (n) => (n === 0.5 ? "半碗" : `${Math.floor(n)} 碗${n % 1 ? "半" : ""}`);

export const LIMITS = { age: [18, 80], height: [130, 210], weight: [30, 200] };

export function calc({ sex, age, height, weight, act }) {
  const m = height / 100;
  const bmi = Math.round((weight / m ** 2) * 10) / 10;
  const level = BMI_LEVELS.find(([max]) => bmi < max)[1];
  // 基礎代謝：Mifflin-St Jeor 公式；一天消耗＝基礎代謝 × 活動量
  const bmr = 10 * weight + 6.25 * height - 5 * age + (sex === "m" ? 5 : -161);
  const tdee = bmr * ACTIVITY.find((a) => a.key === act).x;
  const base = { bmi, level, bmr: near(bmr, 10), tdee: near(tdee, 10), normal: [Math.ceil(18.45 * m ** 2), Math.floor(23.949 * m ** 2)] };
  // 底線：不低於基礎代謝，女生不低於 1,200、男生不低於 1,500 大卡
  const least = sex === "m" ? 1500 : 1200;
  const floor = Math.max(bmr, least);
  const old = age >= 65;
  // 體重比較重的人，蛋白質用 BMI 27 的體重抓，才不會算太多；一天至少 60 公克（一餐 20）
  const proteinMeal = Math.max(20, Math.round((Math.min(weight, 27 * m ** 2) * 1.2) / 3));
  const day = (k) => ({ protein: Math.max(proteinMeal * 3, Math.round(Math.min(weight, 27 * m ** 2) * 1.2)), proteinMeal, rice: riceBowls(k), veg: k < 1900 ? 3 : k < 2350 ? 4 : 5, fruit: k < 1900 ? 2 : k < 2350 ? 3 : 4 });
  // 不給減肥數字的人：light 過輕、slim 偏瘦（BMI 不到 20）、senior 65 歲以上體重正常
  const stay = bmi < 18.5 ? "light" : bmi < 20 ? "slim" : old && bmi < 24 ? "senior" : null;
  if (stay) {
    const keep = Math.max(least, near(tdee, 50));
    return { ...base, old, stay, keep, ...day(keep) };
  }
  // 用掉的本來就不多，再少吃也沒有空間
  if (tdee - floor < 100) {
    const keep = Math.ceil(floor / 50) * 50;
    return { ...base, old, stay: "small", keep, ...day(keep) };
  }
  const [big, small] = bmi < 24 ? [300, 200] : [500, 300];
  const low = Math.ceil(Math.max(floor, tdee - big) / 50) * 50;
  const high = Math.max(low, near(tdee - small, 50));
  const mid = (low + high) / 2;
  return { ...base, old, low, high, tight: tdee - small < floor, meal: near(mid / 3, 50), goal: bmi >= 30 ? Math.round(weight * 0.05) : 0, ...day(mid) };
}
