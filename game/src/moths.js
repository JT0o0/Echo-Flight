// ---------- 飛蛾（負責人：B，M3 才做）
// 飛蛾散布在洞穴裡，平常看不見；被聲波掃到或自己閃一下時才會短暫出現。吃到可以加分、補聲能。
//
// 對其他模組的承諾：
//   resetMoths()                 清空所有飛蛾
//   updateMoths(cameraX, time)   在前方生成新飛蛾、讓牠們飛舞、丟掉後方的
//   revealMoths(x, y, time)      從 (x, y) 發出的聲波掃到哪些飛蛾
//   eatMothsNear(x, y)           吃掉 (x, y) 附近的飛蛾，回傳吃到幾隻
//   getMoths()                   回傳飛蛾陣列，給 render.js 畫
//
// 每隻飛蛾建議的資料格式：
//   { x, y, baseY, seenTime, eaten }
//   seenTime = 被聲波掃到的時間，render.js 會在這之後的一小段時間把牠畫出來

import { CONFIG } from './config.js';

let moths = [];

export function resetMoths() {
  moths = [];
}

export function updateMoths(cameraX, time) {
  // TODO(B, M3): 在畫面右邊外面生成新飛蛾（間距 CONFIG.moths.spacing），
  //   不要生成在岩石裡（提示：world.js 的 isSolidAt）。
  //   讓牠們以 baseY 為中心上下飛舞（提示：Math.sin(time)）。
  //   丟掉已經在畫面左邊外面的飛蛾。
}

export function revealMoths(x, y, time) {
  // TODO(B, M3): 距離 (x, y) 在 CONFIG.sonar.radius 以內的飛蛾，
  //   把 seenTime 設成「聲波傳到牠的時間」= time + 距離 / CONFIG.sonar.waveSpeed
}

export function eatMothsNear(x, y) {
  // TODO(B, M3): 距離 (x, y) 小於 CONFIG.moths.eatRadius 而且還沒被吃的飛蛾，標記 eaten = true。
  //   回傳這次吃到幾隻。
  return 0;
}

export function getMoths() {
  return moths;
}
