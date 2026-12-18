// ---------- 蝙蝠（負責人：A）
// 蝙蝠的座標 (x, y) 是牠「中心點」在世界中的像素位置。
// x 由 main.js 跟著攝影機設定，這裡只負責上下移動和碰撞。

import { CONFIG, TILE, SCREEN_H } from './config.js';
import { isSolid } from './world.js';
import { clamp } from './utils.js';

export function createBat() {
  return {
    x: CONFIG.bat.screenX,
    y: SCREEN_H / 2,
    vy: 0,     // 垂直速度，做慣性時會用到
    flap: 0    // 翅膀動畫計時（秒），每幀加 dt。D 用 Math.floor(flap × 每秒幾張) % 影格數 決定畫哪一張
  };
}

export function updateBat(bat, input, dt) {
  // 暫代版本：按住上下鍵就等速移動。
  const dir = (input.down ? 1 : 0) - (input.up ? 1 : 0);
  bat.y += dir * CONFIG.bat.moveSpeed * dt;

  // 碰撞方框的上下緣都要離畫面邊緣至少 edgeMargin 像素，
  // 所以中心點的範圍要再往內縮半個方框高。
  const minY = CONFIG.bat.height / 2 + CONFIG.bat.edgeMargin;
  const maxY = SCREEN_H - CONFIG.bat.height / 2 - CONFIG.bat.edgeMargin;
  bat.y = clamp(bat.y, minY, maxY);

  // 用經過的秒數當計時器，電腦快慢不同，翅膀拍動的速度也一樣
  bat.flap += dt;

  // TODO(A, 加分): 加上慣性，讓移動更滑順（提示：vy 每一幀往目標速度靠近一點）
}

export function batHitsWall(bat) {
  // 1. 碰撞方框的左、右、上、下邊（世界像素座標）。方框涵蓋 [left, right) × [top, bottom)
  const left = bat.x - CONFIG.bat.width / 2;
  const right = bat.x + CONFIG.bat.width / 2;
  const top = bat.y - CONFIG.bat.height / 2;
  const bottom = bat.y + CONFIG.bat.height / 2;

  // 2. 換成格子座標：方框蓋到第 firstTx～lastTx 欄、第 firstTy～lastTy 列。
  //    右邊和下邊用 Math.ceil(...) - 1：邊剛好落在格線上時（例如 right = 8），
  //    方框只碰到格線、沒有蓋進下一格，不能算進去，否則離牆還有距離就會誤判。
  const firstTx = Math.floor(left / TILE);
  const lastTx = Math.ceil(right / TILE) - 1;
  const firstTy = Math.floor(top / TILE);
  const lastTy = Math.ceil(bottom / TILE) - 1;

  // 3. 蓋到的每一格都問一次，有任何一格是岩石就算撞到
  for (let ty = firstTy; ty <= lastTy; ty++) {
    for (let tx = firstTx; tx <= lastTx; tx++) {
      if (isSolid(tx, ty)) return true;
    }
  }
  return false;
}