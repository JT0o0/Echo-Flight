// ---------- 小工具（大家共用）
// 好幾個模組都會用到的數學函式。需要新的共用函式可以加在這裡，加之前先在群組說一聲。

import { CONFIG } from './config.js';

// 把 v 限制在 min 到 max 之間
export const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

// 線性內插：t = 0 時得到 a，t = 1 時得到 b，t = 0.5 時得到正中間
export const lerp = (a, b, t) => a + (b - a) * t;

// min 到 max 之間的隨機小數
export const randRange = (min, max) => min + Math.random() * (max - min);

// min 到 max 之間的隨機整數（包含 min 和 max）
export const randInt = (min, max) => Math.floor(randRange(min, max + 1));

// 世界位置 x 的難度，0 = 最簡單，1 = 最難
export function difficultyAt(x) {
  const { startDistance, rampDistance } = CONFIG.difficulty;
  return clamp((x - startDistance) / rampDistance, 0, 1);
}

// 取 [起點, 終點] 設定在難度 d 時的值
// 例：byDifficulty(CONFIG.speed, 0.5) 會得到速度起點和終點的中間值
export const byDifficulty = ([start, end], d) => lerp(start, end, d);
