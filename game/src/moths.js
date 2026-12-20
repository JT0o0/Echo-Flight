// ---------- 飛蛾（負責人：B，M3 才做）
// 飛蛾散布在洞穴裡，平常看不見；被聲波掃到或自己閃一下時才會短暫出現。吃到可以加分、補聲能。

import { CONFIG, SCREEN_W, SCREEN_H } from './config.js';
import { isSolidAt } from './world.js';
import { randRange } from './utils.js';

let moths = [];
let nextSpawnX = 240; // 第一隻飛蛾出現的水平位置（避開起飛安全區）

export function resetMoths() {
  moths = [];
  nextSpawnX = 240;
}

export function updateMoths(cameraX, time) {
  const spacing = CONFIG.moths.spacing;  // [最小間距, 最大間距]
  const spawnLimit = cameraX + SCREEN_W + CONFIG.world.generateAhead;

  // 1. 在畫面右邊外面生成新飛蛾
  while (nextSpawnX < spawnLimit) {
    const x = nextSpawnX;
    // 在上下範圍內嘗試找一個「不是岩石」的安全空位放飛蛾
    for (let attempt = 0; attempt < 25; attempt++) {
      const baseY = 24 + Math.random() * (SCREEN_H - 48);
      if (!isSolidAt(x, baseY) && !isSolidAt(x, baseY - 12) && !isSolidAt(x, baseY + 12)) {
        moths.push({
          x,
          y: baseY,
          baseY,
          seenTime: -999,
          eaten: false,
          phase: Math.random() * Math.PI * 2, // 讓每隻飛蛾上下擺動的節奏錯開
        });
        break;
      }
    }
    // 下一隻飛蛾的水平間距（帶一點隨機變化，比較自然）
    nextSpawnX += randRange(spacing[0], spacing[1]);
  }

  // 2. 讓還沒被吃的飛蛾以 baseY 為中心上下飛舞
  for (const m of moths) {
    if (!m.eaten) {
      const floatY = m.baseY + Math.sin(time * 4 + m.phase) * 6;
      // 確保飛舞時不會不小心鑽進岩石裡
      if (!isSolidAt(m.x, floatY)) {
        m.y = floatY;
      }
    }
  }

  // 3. 丟掉已經飛出畫面左邊外面的舊飛蛾，節省記憶體
  const keepLeft = cameraX - 200;
  moths = moths.filter((m) => m.x > keepLeft);
}

export function revealMoths(x, y, time) {
  const radius = CONFIG.sonar?.radius ?? 140;
  const waveSpeed = CONFIG.sonar?.waveSpeed ?? 300;

  // 距離 (x, y) 在聲波半徑以內的飛蛾，設定聲波傳到牠的時間
  for (const m of moths) {
    if (m.eaten) continue;
    const dist = Math.hypot(m.x - x, m.y - y);
    if (dist <= radius) {
      m.seenTime = time + dist / waveSpeed;
    }
  }
}

export function eatMothsNear(x, y) {
  const eatRadius = CONFIG.moths?.eatRadius ?? 14;
  let eatenCount = 0;

  // 距離小於吃掉半徑且還沒被吃的飛蛾，標記為 eaten = true
  for (const m of moths) {
    if (m.eaten) continue;
    const dist = Math.hypot(m.x - x, m.y - y);
    if (dist <= eatRadius) {
      m.eaten = true;
      eatenCount += 1;
    }
  }

  return eatenCount;
}

export function getMoths() {
  return moths;
}
