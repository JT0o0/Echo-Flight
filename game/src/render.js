// ---------- 畫面（負責人：D）
// 每一幀把遊戲狀態畫到 320×180 的畫布上，CSS 再把畫布放大到整個視窗。
//
// 世界座標 → 畫布座標：
//   畫布 x = 世界 x - 攝影機位置
//   畫布 y = 世界 y（垂直方向不捲動）
//
// 對其他模組的承諾：
//   initRender(canvas)  初始化畫布
//   render(game)        畫一幀

import { CONFIG, TILE, ROWS, SCREEN_W, SCREEN_H } from './config.js';
import { isSolid } from './world.js';
import { getEchoes, getWaves } from './sonar.js';
import { getMoths } from './moths.js';
import { BAT_FRAMES, BAT_DEATH, BAT_HITBOX_COL, BAT_PALETTE, MOTH_FRAMES, MOTH_PALETTE, drawSprite } from './sprites.js';

const COLORS = CONFIG.colors;
const BAT_FPS = 8;                 // 翅膀每秒換幾張影格
const MOTH_VISIBLE_DURATION = 1;   // 飛蛾被聲波掃到之後看得見幾秒
const MOTH_SCALE = 2;              // 飛蛾放大幾倍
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
  drawWaves(cam, game.time);
  drawEchoes(cam, game.time);
  drawMoths(cam, game.time);
  drawBat(cam, game);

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

// 擴散中的聲波圈：半徑 = (現在時間 - startTime) × waveSpeed，超過 radius 就不畫
function drawWaves(cam, time) {
  ctx.save();
  ctx.strokeStyle = COLORS.echo[0];
  ctx.lineWidth = 1;

  for (const wave of getWaves()) {
    const elapsed = time - wave.startTime;
    const radius = elapsed * CONFIG.sonar.waveSpeed;
    if (radius <= 0 || radius > wave.radius) continue;

    ctx.beginPath();
    ctx.arc(
      Math.floor(wave.x) - cam,
      Math.floor(wave.y),
      radius,
      0,
      Math.PI * 2
    );
    ctx.stroke();
  }

  ctx.restore();
}

// 回聲點：距離越遠用越後面的顏色（近紅遠紫），依剩下的時間慢慢淡出
function drawEchoes(cam, time) {
  const echoColors = COLORS.echo;

  if (echoColors.length === 0) return;

  ctx.save();

  for (const e of getEchoes()) {
    if (time < e.revealTime || time > e.expireTime) continue;

    const lifetime = e.expireTime - e.revealTime;
    if (lifetime <= 0) continue;

    const distanceRatio = Math.max(
      0,
      Math.min(1, e.dist / CONFIG.sonar.radius)
    );

    const colorIndex = Math.min(
      echoColors.length - 1,
      Math.floor(distanceRatio * echoColors.length)
    );

    const remainingRatio = Math.max(
      0,
      Math.min(1, (e.expireTime - time) / lifetime)
    );

    ctx.fillStyle = echoColors[colorIndex];
    ctx.globalAlpha = remainingRatio;
    ctx.fillRect(
      Math.floor(e.x) - cam,
      Math.floor(e.y),
      1,
      1
    );
  }

  ctx.restore();
}

// 飛蛾：只在 seenTime 之後的一小段時間內出現，然後淡出；被吃掉的不畫
function drawMoths(cam, time) {
  const sprite = MOTH_FRAMES[0];
  const width = sprite[0].length * MOTH_SCALE;
  const height = sprite.length * MOTH_SCALE;

  ctx.save();

  for (const moth of getMoths()) {
    if (moth.eaten) continue;

    const elapsed = time - moth.seenTime;
    if (elapsed < 0 || elapsed >= MOTH_VISIBLE_DURATION) continue;

    ctx.globalAlpha = 1 - elapsed / MOTH_VISIBLE_DURATION;

    // 飛蛾的 (x, y) 是中心點，往左上移半張圖
    drawSprite(
      ctx,
      sprite,
      MOTH_PALETTE,
      Math.floor(moth.x) - cam - Math.floor(width / 2),
      Math.floor(moth.y) - Math.floor(height / 2),
      MOTH_SCALE
    );
  }

  ctx.restore();
}

// 死掉的蝙蝠：換成 BAT_DEATH 這張圖，身體換成撞擊的顏色
const BAT_DEATH_PALETTE = {
  ...BAT_PALETTE,
  "#": COLORS.crash,
};

function drawBat(cam, game) {
  const b = game.bat;
  const dead = game.mode === "dead" || game.mode === "over";

  if (dead) {
    // 死亡圖跟飛行的圖大小不同（11 × 20），以蝙蝠的中心點置中
    const sprite = BAT_DEATH[0];
    drawSprite(
      ctx,
      sprite,
      BAT_DEATH_PALETTE,
      Math.floor(b.x) - cam - Math.floor(sprite[0].length / 2),
      Math.floor(b.y) - Math.floor(sprite.length / 2)
    );
    return;
  }

  // flap 的單位是秒，乘上每秒幾張才是第幾張影格
  const frameIndex = Math.floor(b.flap * BAT_FPS) % BAT_FRAMES.length;
  const sprite = BAT_FRAMES[frameIndex];

  // 先把世界座標取整數再減 cam，跟回聲點一樣；
  // 不能用 Math.round(b.x - ...) - cam，攝影機每移動半個像素，蝙蝠就會左右跳一格。
  // 碰撞方框對準圖的頭和身體（第 BAT_HITBOX_COL 欄開始），所以圖要再往左移 BAT_HITBOX_COL 格。
  drawSprite(
    ctx,
    sprite,
    BAT_PALETTE,
    Math.floor(b.x) - cam - Math.floor(CONFIG.bat.width / 2) - BAT_HITBOX_COL,
    Math.floor(b.y) - Math.floor(CONFIG.bat.height / 2)
  );
}
