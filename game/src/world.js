// ---------- 地形（負責人：B）
// 世界由一格一格的方塊組成：x 方向無限延伸，y 方向固定 ROWS 格（45 格）。
// 一格是 TILE × TILE 像素。

import { CONFIG, TILE, ROWS, SCREEN_W } from './config.js';

// 用 Map 記錄每一欄（tx）的地形資料：{ top: 洞頂格數, bottom: 洞底格數 }
const columns = new Map();

// 記錄目前已經生成到最右邊第幾欄，以及上一欄的天花板高度、通道寬度
let generatedUntilTx = -1;
let currentTop = 6;
let currentGap = ROWS - 12; // 初始通道寬度（45 - 12 = 33 格）

// 輔助函式：生成指定第 tx 欄的洞穴資料
function generateColumn(tx) {
  // 1. 起飛前 40 格（安全緩衝區）：保持平直寬敞，讓玩家剛開場不會馬上撞牆
  if (tx < 40) {
    columns.set(tx, { top: 6, bottom: ROWS - 6 });
    return;
  }

  // 2. 隨距離（tx 越大）慢慢把通道變窄，增加難度（最窄保留 14 格）
  const minGap = 14;
  const maxGap = ROWS - 12;
  const shrink = Math.min(maxGap - minGap, Math.floor((tx - 40) / 80));
  const targetGap = maxGap - shrink;

  if (currentGap > targetGap && Math.random() < 0.25) {
    currentGap -= 1;
  }

  // 3. 讓洞頂（天花板）隨機往上、不變、或往下移動 1 格，形成天然起伏
  const step = Math.floor(Math.random() * 3) - 1; // 結果為 -1, 0, 或 1
  const minTop = 3;
  const maxTop = ROWS - 3 - currentGap;
  currentTop = Math.max(minTop, Math.min(maxTop, currentTop + step));

  let top = currentTop;
  let bottom = currentTop + currentGap;

  // 4. 鐘乳石與石筍（M2 障礙物）：偶爾從天花板往下長、或從地板往上長 2～4 格
  // 每隔一小段距離才隨機出現，確保蝙蝠有空間閃躲
  if (tx > 70 && tx % 9 === 0 && Math.random() < 0.55) {
    const spikeLen = 2 + Math.floor(Math.random() * 3); // 突出 2 ~ 4 格
    if (Math.random() < 0.5) {
      top = Math.min(bottom - 10, top + spikeLen); // 天花板長出鐘乳石
    } else {
      bottom = Math.max(top + 10, bottom - spikeLen); // 地板長出石筍
    }
  }

  columns.set(tx, { top, bottom });
}

export function resetWorld() {
  // 清空所有地形資料，回到開場狀態
  columns.clear();
  generatedUntilTx = -1;
  currentTop = 6;
  currentGap = ROWS - 12;
}

export function updateWorld(cameraX) {
  const keepBehind = CONFIG.world?.keepBehind ?? 200;
  const generateAhead = CONFIG.world?.generateAhead ?? 400;

  const minTx = Math.floor((cameraX - keepBehind) / TILE);
  const maxTx = Math.floor((cameraX + SCREEN_W + generateAhead) / TILE);

  // 生成右側尚未建立的新地形
  while (generatedUntilTx < maxTx) {
    generatedUntilTx += 1;
    generateColumn(generatedUntilTx);
  }

  // 清除左側已經飛過去、用不到的舊欄位，節省記憶體
  for (const tx of columns.keys()) {
    if (tx < minTx) {
      columns.delete(tx);
    } else {
      break; // Map 依照插入順序排列，遇到還在畫面內的就停止
    }
  }
}

export function isSolid(tx, ty) {
  // 世界上下緣之外一律當成岩石
  if (ty < 0 || ty >= ROWS) return true;

  const col = columns.get(tx);
  // 還沒生成的欄位回傳 false（空氣）
  if (!col) return false;

  // 在洞頂之上，或在洞底之下，就是岩石
  return ty < col.top || ty >= col.bottom;
}

export function isSolidAt(px, py) {
  return isSolid(Math.floor(px / TILE), Math.floor(py / TILE));
}
