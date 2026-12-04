// ---------- 聲納（負責人：C）
// 玩家發聲時，聲波從蝙蝠往四面八方擴散，打到岩石就留下「回聲點」。
// 牆壁本身永遠不會畫出來，玩家看到的洞穴形狀全部來自回聲點。
//
// 對其他模組的承諾：
//   resetSonar()          清空回聲、聲能回滿
//   ping(x, y, time)      從 (x, y) 發聲。成功回傳 true，聲能不足回傳 false
//   updateSonar(dt, time) 每一幀呼叫：回復聲能、清掉過期的回聲
//   addEnergy(amount)     增加聲能（吃到飛蛾時用）
//   getEchoes()           回傳回聲點陣列，給 render.js 畫
//   getWaves()            回傳擴散中的聲波圈陣列，給 render.js 畫
//   getEnergy()           回傳目前聲能
//
// 回聲點的資料格式（render.js 依照這個格式畫圖，欄位名稱不要改）：
//   { x, y, dist, revealTime, expireTime }
//   x, y        打到岩石的位置（世界像素座標）
//   dist        離發聲點多遠，D 用它決定顏色
//   revealTime  聲波傳到這裡的時間，在這之前不畫
//   expireTime  這個時間之後就消失
//
// 聲波圈的資料格式：
//   { x, y, startTime }

import { CONFIG } from './config.js';
import { isSolidAt } from './world.js';

let echoes = [];
let waves = [];
let energy = CONFIG.energy.max;

export function resetSonar() {
  echoes = [];
  waves = [];
  energy = CONFIG.energy.max;
}

export function ping(x, y, time) {
  // TODO(C, M2):
  //   1. 聲能不到 CONFIG.energy.pingCost 就回傳 false
  //   2. 扣掉聲能，在 waves 加一個聲波圈
  //   3. 往 360° 平均發出 CONFIG.sonar.rays 條射線。每條射線從 (x, y) 出發，
  //      沿著自己的角度每次往前走 CONFIG.sonar.step 像素：
  //        碰到岩石（isSolidAt）→ 在 echoes 加一個回聲點，這條射線結束
  //        走超過 CONFIG.sonar.radius → 什麼都沒打到，這條射線結束
  //   4. revealTime = time + dist / CONFIG.sonar.waveSpeed
  //      expireTime = revealTime + CONFIG.sonar.echoLife
  //   5. 回傳 true
  return false;
}

export function updateSonar(dt, time) {
  // TODO(C, M2): 每秒回復 CONFIG.energy.regen 聲能，但不能超過上限
  // TODO(C, M2): 刪掉 expireTime 已經過了的回聲點
  // TODO(C, M2): 刪掉已經擴散超過 radius 的聲波圈
}

export function addEnergy(amount) {
  // TODO(C, M3): 增加聲能，但不能超過上限
}

export function getEchoes() {
  return echoes;
}

export function getWaves() {
  return waves;
}

export function getEnergy() {
  return energy;
}
