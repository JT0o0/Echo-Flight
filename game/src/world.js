// ---------- 地形（負責人：B）
// 世界由一格一格的方塊組成：x 方向無限延伸，y 方向固定 ROWS 格（45 格）。
// 一格是 TILE × TILE 像素。
//
// 格子座標 (tx, ty) 和像素座標 (px, py) 的換算：
//   tx = Math.floor(px / TILE)
//   ty = Math.floor(py / TILE)
//
// 對其他模組的承諾（介面合約，函式名稱和參數不要改）：
//   resetWorld()          回到開場狀態
//   updateWorld(cameraX)  確保畫面附近的地形都已經生成
//   isSolid(tx, ty)       這一格是不是岩石
//   isSolidAt(px, py)     這個像素位置是不是岩石
//
// 資料怎麼存由你決定。建議先從最簡單的開始：每一欄只記「洞頂在第幾格」和「洞底在第幾格」。

import { CONFIG, TILE, ROWS, SCREEN_W } from './config.js';

export function resetWorld() {
  // TODO(B, M1): 清空所有地形資料，回到開場狀態
}

export function updateWorld(cameraX) {
  // TODO(B, M1): 確保這段範圍內的每一欄都已經生成：
  //   從 cameraX - CONFIG.world.keepBehind
  //   到 cameraX + SCREEN_W + CONFIG.world.generateAhead
  // 也把更左邊、已經用不到的欄位丟掉，不然記憶體會一直變大。
}

export function isSolid(tx, ty) {
  // 世界上下緣之外一律當成岩石
  if (ty < 0 || ty >= ROWS) return true;

  // 暫代版本：上下各 6 格是岩石，中間是一條平直的通道。
  // TODO(B, M1): 改成查詢你生成的地形資料。還沒生成的欄位回傳 false。
  return ty < 6 || ty >= ROWS - 6;
}

export function isSolidAt(px, py) {
  return isSolid(Math.floor(px / TILE), Math.floor(py / TILE));
}
