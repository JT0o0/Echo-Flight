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
  drawWaves(cam, game.time);
  drawEchoes(cam, game.time);
  drawMoths(cam, game.time);
  drawBat(cam, game);

  // TODO(D, M2): 畫出擴散中的聲波圈（getWaves()），半徑 = (現在時間 - startTime) × waveSpeed

  function drawWaves(cam, time) {
    ctx.save();
    ctx.strokeStyle = COLORS.echo[0];
    ctx.lineWidth = 1;

    for (const wave of getWaves()) {
      const elapsed = time - wave.startTime;
      if (elapsed < 0) continue;

      const radius = elapsed * wave.waveSpeed;
      if (radius <= 0) continue;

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
  
  // TODO(D, M3): 畫飛蛾（getMoths()），只在 seenTime 之後的一小段時間內出現

  const MOTH_VISIBLE_DURATION = 1;

  function drawMoths(cam, time) {
    ctx.save();

    for (const moth of getMoths()) {
      if (moth.seenTime === undefined || moth.seenTime === null) continue;

      const elapsed = time - moth.seenTime;
      if (elapsed < 0 || elapsed >= MOTH_VISIBLE_DURATION) continue;

      ctx.globalAlpha = 1 - elapsed / MOTH_VISIBLE_DURATION;

      const pixelSize = 2;
      const startX = Math.floor(moth.x) - cam;
      const startY = Math.floor(moth.y);

      for (let row = 0; row < MOTH_PIXELS.length; row++) {
        for (let col = 0; col < MOTH_PIXELS[row].length; col++) {
          const symbol = MOTH_PIXELS[row][col];
          const color = MOTH_PALETTE[symbol];

          if (!color) continue;

          ctx.fillStyle = color;
          ctx.fillRect(
            startX + col * pixelSize,
            startY + row * pixelSize,
            pixelSize,
            pixelSize
          );
        }
      }
    }

    ctx.restore();
  }
  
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


const MAX_ECHO_DIST = 300;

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
      Math.min(1, e.dist / MAX_ECHO_DIST)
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

function drawBat(cam, game) {
  const b = game.bat;
  const dead = game.mode === "dead" || game.mode === "over";

  const frameIndex = Math.floor(b.flap) % BAT_FRAMES.length;
  const sprite = BAT_FRAMES[frameIndex];

  const palette = dead
    ? {
        ...BAT_PALETTE,
        "#": COLORS.crash,
        "=": COLORS.crash,
        "o": COLORS.crash,
      }
    : BAT_PALETTE;

  const spriteWidth = sprite[0].length;
  const spriteHeight = sprite.length;

  drawSprite(
    ctx,
    sprite,
    palette,
    Math.round(b.x - spriteWidth / 2) - cam,
    Math.round(b.y - spriteHeight / 2)
  );
}
