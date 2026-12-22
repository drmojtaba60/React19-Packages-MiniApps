import { toJalaali, toGregorian, jalaaliMonthLength } from "jalaali-js";
export { toJalaali, toGregorian, jalaaliMonthLength };
export const months = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
];
export const weekdays = [
  "شنبه",
  "یکشنبه",
  "دوشنبه",
  "سه‌شنبه",
  "چهارشنبه",
  "پنجشنبه",
  "جمعه",
];
export const fa = (v: number | string) =>
  String(v).replace(/\d/g, (c) => "۰۱۲۳۴۵۶۷۸۹"[Number(c)]);
export const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const today = () => dayKey(new Date());
export const fromKey = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d, 12);
};
export const shiftDay = (key: string, n: number) => {
  const d = fromKey(key);
  d.setDate(d.getDate() + n);
  return dayKey(d);
};
export const toKey = (y: number, m: number, d: number) => {
  const g = toGregorian(y, m, d);
  return dayKey(new Date(g.gy, g.gm - 1, g.gd, 12));
};
export const jalali = (key: string) => toJalaali(fromKey(key));
export const dateLabel = (key: string, year = false) => {
  const j = jalali(key);
  return `${weekdays[(fromKey(key).getDay() + 1) % 7]}، ${fa(j.jd)} ${months[j.jm - 1]}${year ? " " + fa(j.jy) : ""}`;
};
