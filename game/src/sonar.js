// ---------- 聲納（負責人：C）
// 玩家發聲時，聲波從蝙蝠往四面八方擴散，打到岩石就留下「回聲點」。
// 牆壁本身永遠不會畫出來，玩家看到的洞穴形狀全部來自回聲點。
//
// 對其他模組的承諾：
//   resetSonar()          清空回聲、聲能回滿
//   ping(x, y, time)      發聲，聲能不足時不發聲
//   updateSonar(dt, time) 每一幀回復聲能並清除過期資料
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
//   { x, y, startTime, radius }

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
  if (energy < CONFIG.energy.pingCost) return false;

  energy -= CONFIG.energy.pingCost;
  waves.push({ x, y, startTime: time, radius: CONFIG.sonar.radius });

  for (let i = 0; i < CONFIG.sonar.rays; i++) {
    const angle = (i / CONFIG.sonar.rays) * Math.PI * 2;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);

    for (let dist = CONFIG.sonar.step; dist <= CONFIG.sonar.radius; dist += CONFIG.sonar.step) {
      const hitX = x + dx * dist;
      const hitY = y + dy * dist;
      if (!isSolidAt(hitX, hitY)) continue;

      const revealTime = time + dist / CONFIG.sonar.waveSpeed;
      echoes.push({
        x: hitX,
        y: hitY,
        dist,
        revealTime,
        expireTime: revealTime + CONFIG.sonar.echoLife
      });
      break;
    }
  }

  return true;
}

export function updateSonar(dt, time) {
  energy = Math.min(CONFIG.energy.max, energy + CONFIG.energy.regen * dt);
  echoes = echoes.filter(echo => echo.expireTime >= time);
  waves = waves.filter(wave =>
    (time - wave.startTime) * CONFIG.sonar.waveSpeed <= wave.radius
  );
}

export function addEnergy(amount) {
  energy = Math.max(0, Math.min(CONFIG.energy.max, energy + amount));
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
