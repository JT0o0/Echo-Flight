// ---------- 蝙蝠（負責人：A）
// 蝙蝠的座標 (x, y) 是牠「中心點」在世界中的像素位置。
// x 由 main.js 跟著攝影機設定，這裡只負責上下移動和碰撞。

import { CONFIG, SCREEN_H } from './config.js';
import { isSolid } from './world.js';

export function createBat() {
  return {
    x: CONFIG.bat.screenX,
    y: SCREEN_H / 2,
    vy: 0,     // 垂直速度，做慣性時會用到
    flap: 0    // 翅膀動畫計時，D 用它決定要畫哪一張影格
  };
}

export function updateBat(bat, input, dt) {
  // 暫代版本：按住上下鍵就等速移動。
  const dir = (input.down ? 1 : 0) - (input.up ? 1 : 0);
  bat.y += dir * CONFIG.bat.moveSpeed * dt;

  // TODO(A, M1): 限制 bat.y 不要超出畫面上下緣（CONFIG.bat.edgeMargin，提示：utils.js 的 clamp）
  // TODO(A, M1): 每一幀累加 bat.flap，讓 D 可以做翅膀動畫
  // TODO(A, 加分): 加上慣性，讓移動更滑順（提示：vy 每一幀往目標速度靠近一點）
}

export function batHitsWall(bat) {
  // TODO(A, M1): 檢查蝙蝠的碰撞方框有沒有碰到岩石，碰到就回傳 true。
  // 碰撞方框以 (bat.x, bat.y) 為中心，寬 CONFIG.bat.width、高 CONFIG.bat.height。
  // 提示：方框可能同時蓋到好幾格，要把蓋到的每一格都用 isSolid(tx, ty) 檢查。
  return false;
}
