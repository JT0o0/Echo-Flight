// ---------- 畫面（負責人：D）
// 每一幀把遊戲狀態畫到 320×180 的畫布上，CSS 再把畫布放大到整個視窗。
//
// 世界座標 → 畫布座標：
//   畫布 x = 世界 x - 攝影機位置
//   畫布 y = 世界 y（垂直方向不捲動）
//
// 這個檔案目前是「暫代版本」：只畫出能讓大家測試的最少東西。D 要把它改成真正的畫面。
//
// 對其他模組的承諾：
//   initRender(canvas)  初始化畫布
//   render(game)        畫一幀

import { CONFIG, TILE, ROWS, SCREEN_W, SCREEN_H } from './config.js';
import { isSolid } from './world.js';
import { getEchoes, getWaves } from './sonar.js';
import { getMoths } from './moths.js';
import { BAT_FRAMES, BAT_PALETTE, drawSprite } from './sprites.js';

const COLORS = CONFIG.colors;
let ctx = null;

export function initRender(canvas) {
  canvas.width = SCREEN_W;
  canvas.height = SCREEN_H;
  ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;  // 放大時不要模糊
}

export function render(game) {
  // 攝影機位置取整數，像素才會對齊、不會糊掉
  const cam = Math.floor(game.cameraX);

  ctx.fillStyle = COLORS.background;
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

  if (game.debug) drawDebugWalls(cam);
  drawEchoes(cam, game.time);
  drawBat(cam, game);

  // TODO(D, M2): 畫出擴散中的聲波圈（getWaves()），半徑 = (現在時間 - startTime) × waveSpeed
  // TODO(D, M3): 畫飛蛾（getMoths()），只在 seenTime 之後的一小段時間內出現
  // TODO(D, 加分): 吃到飛蛾的粒子、撞牆的特效、背景灰塵
}

// 除錯模式（按 D）：把所有岩石畫出來，不用等聲納完成就能檢查地形和碰撞
function drawDebugWalls(cam) {
  ctx.fillStyle = COLORS.debugWall;
  const firstTx = Math.floor(cam / TILE);
  const lastTx = Math.floor((cam + SCREEN_W) / TILE);
  for (let tx = firstTx; tx <= lastTx; tx++) {
    for (let ty = 0; ty < ROWS; ty++) {
      if (isSolid(tx, ty)) ctx.fillRect(tx * TILE - cam, ty * TILE, TILE, TILE);
    }
  }
}

function drawEchoes(cam, time) {
  // 暫代版本：已經亮起、還沒消失的回聲點，一律畫成 1 個白色像素。
  // TODO(D, M2): 依 dist 換顏色（COLORS.echo 由近到遠），依剩下的時間慢慢淡出（ctx.globalAlpha）
  ctx.fillStyle = COLORS.bat;
  for (const e of getEchoes()) {
    if (time < e.revealTime || time > e.expireTime) continue;
    ctx.fillRect(Math.floor(e.x) - cam, Math.floor(e.y), 1, 1);
  }
}

function drawBat(cam, game) {
  // 暫代版本：用一個方框代表蝙蝠，大小等於碰撞方框。
  // TODO(D, M1): 改用 drawSprite 畫 BAT_FRAMES，並依 game.bat.flap 切換影格
  const b = game.bat;
  const w = CONFIG.bat.width;
  const h = CONFIG.bat.height;
  const dead = game.mode === 'dead' || game.mode === 'over';
  ctx.fillStyle = dead ? COLORS.crash : COLORS.bat;
  ctx.fillRect(Math.round(b.x - w / 2) - cam, Math.round(b.y - h / 2), w, h);
}
