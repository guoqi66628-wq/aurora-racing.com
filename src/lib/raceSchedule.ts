// ================= 赛事配置（每年只需改这一块） =================
// 赛季年份：赛后显示 "2026 赛季圆满结束"
export const SEASON_YEAR = 2026;
// Day 0 当天 00:00（北京时间）= 倒计时目标；之后每 24 小时自动切到下一天
export const RACE_START = new Date("2026-11-16T00:00:00+08:00");
// 每天的关键事项，数组长度即比赛天数；最后一天结束后自动进入"赛季结束"
export const RACE_SCHEDULE = [
  { zh: "车队注册",        en: "Team Registration" },
  { zh: "电池箱检查",      en: "Accumulator Inspection" },
  { zh: "静态检查 & 答辩", en: "Static Inspection & Design Report" },
  { zh: "静态检查 & 答辩", en: "Static Inspection & Design Report" },
  { zh: "八字绕环",        en: "Skid Pad" },
  { zh: "高速避障",        en: "Autocross" },
  { zh: "耐久测试",        en: "Endurance" },
];
// ==============================================================

export const DAY_MS = 24 * 60 * 60 * 1000;

// countdown = 赛前倒计时；race = 比赛中（day 为第几天）；finished = 本赛季结束
export type RacePhase =
  | { kind: "countdown" }
  | { kind: "race"; day: number }
  | { kind: "finished" };

// 按绝对时间计算，与访客所在时区无关（切换点固定为北京时间每天 00:00）
export function getRacePhase(now: Date): RacePhase {
  const elapsed = now.getTime() - RACE_START.getTime();
  if (elapsed < 0) return { kind: "countdown" };
  const day = Math.floor(elapsed / DAY_MS);
  if (day < RACE_SCHEDULE.length) return { kind: "race", day };
  return { kind: "finished" };
}

// 开发预览：?race=N 强制显示第 N 天，?race=end 显示赛季结束，?race 等同 ?race=1
export function getPreviewPhase(search: string): RacePhase | null {
  const param = new URLSearchParams(search).get("race");
  if (param === null) return null;
  if (param === "end") return { kind: "finished" };
  const day = param === "" ? 1 : parseInt(param, 10);
  if (isNaN(day) || day < 0) return null;
  return day < RACE_SCHEDULE.length ? { kind: "race", day } : { kind: "finished" };
}
