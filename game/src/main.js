// ---------- 主程式（負責人：A）
// 遊戲的進入點：建立遊戲狀態、啟動主迴圈，並依照目前的模式呼叫各模組。
//
// 模式 game.mode 的流程：
//   'title' 開始畫面 ─按 Enter→ 'play' 遊戲中 ─撞牆→ 'dead' 墜落中 ─等一下→ 'over' 結算 ─按 Enter→ 'play'
//
// 每一幀的順序：update(dt) 更新狀態 → render(game) 畫畫面 → updateHUD() 更新介面

import { CONFIG } from './config.js';
import { initInput, input, wasPressed, endFrame } from './input.js';
import { createBat, updateBat, batHitsWall } from './bat.js';
import { resetWorld, updateWorld } from './world.js';
import { resetMoths, updateMoths, revealMoths, eatMothsNear } from './moths.js';
import { resetSonar, ping, updateSonar, addEnergy, getEnergy } from './sonar.js';
import { initRender, render } from './render.js';
import { initUI, showScreen, updateHUD } from './ui.js';
import { initAudio, toggleMute, playPing, playFizzle, playMoth, playCrash } from './audio.js';
import { loadBest, saveBest } from './storage.js';
import { difficultyAt, byDifficulty } from './utils.js';

// 整個遊戲的狀態都在這個物件裡，render.js 也是讀它來畫畫面
const game = {
  mode: 'title',
  time: 0,           // 遊戲開啟後經過的秒數
  cameraX: 0,        // 畫面左緣在世界中的 x（像素）
  speed: CONFIG.speed[0],
  bat: createBat(),
  distance: 0,       // 飛了幾公尺
  score: 0,
  multiplier: 1,
  lastPingTime: 0,   // 上次發聲的時間，用來算安靜了多久
  deathTime: 0,
  best: 0,
  debug: false       // 除錯模式，按 D 切換
};

// 方便除錯：在瀏覽器 DevTools 的主控台（F12 → Console）輸入 game 就能看到目前的狀態
window.game = game;

function startGame() {
  resetWorld();
  resetSonar();
  resetMoths();
  game.mode = 'play';
  game.cameraX = 0;
  game.speed = CONFIG.speed[0];
  game.bat = createBat();
  game.distance = 0;
  game.score = 0;
  game.multiplier = 1;
  game.lastPingTime = game.time;
  updateWorld(game.cameraX);

  // 開場送一記免費的聲波，讓玩家看得到前方。
  // ping() 會扣聲能，所以成功後馬上補回來；也不更新 lastPingTime，倍率照常從開場開始累積。
  if (ping(game.bat.x, game.bat.y, game.time)) {
    addEnergy(CONFIG.energy.pingCost);
    playPing();
  }

  showScreen('play');
}

function die() {
  game.mode = 'dead';
  game.deathTime = game.time;
  playCrash();
}

function showResult() {
  game.mode = 'over';
  const score = Math.floor(game.score);
  const isNewBest = score > game.best;
  if (isNewBest) {
    game.best = score;
    saveBest(score);
  }
  showScreen('over', { score, distance: Math.floor(game.distance), best: game.best, isNewBest });
}

function updatePlay(dt) {
  // 1. 前進：攝影機往右捲，蝙蝠固定在畫面左邊。飛得越遠難度越高，速度也越快
  game.speed = byDifficulty(CONFIG.speed, difficultyAt(game.bat.x));
  const moved = game.speed * dt;  // 這一幀往右飛了幾像素
  game.cameraX += moved;
  game.bat.x = game.cameraX + CONFIG.bat.screenX;
  updateBat(game.bat, input, dt);

  // 2. 地形和飛蛾
  updateWorld(game.cameraX);
  updateMoths(game.cameraX, game.time);

  // 3. 發聲
  if (wasPressed('ping')) {
    if (ping(game.bat.x, game.bat.y, game.time)) {
      game.lastPingTime = game.time;
      revealMoths(game.bat.x, game.bat.y, game.time);
      playPing();
    } else {
      playFizzle();
    }
  }
  updateSonar(dt, game.time);

  // 4. 計分
  //   倍率：安靜越久越高，每 multInterval 秒加一，最高 multMax。
  //   安靜了幾秒 = 現在 - 上次發聲，發聲時 lastPingTime 會更新，倍率自然回到 ×1，不用另外計時。
  //   要放在發聲之後算，這一幀剛發聲的話，這一幀就已經是 ×1。
  const { pxPerMeter, multInterval, multMax, mothPoints } = CONFIG.score;
  const quietTime = game.time - game.lastPingTime;
  game.multiplier = Math.min(multMax, 1 + Math.floor(quietTime / multInterval));

  //   距離：每公尺 1 分 × 當下的倍率。倍率會變，所以每一幀只把這一幀飛的距離加進去
  const meters = moved / pxPerMeter;
  game.distance += meters;
  game.score += meters * game.multiplier;

  //   飛蛾：吃到幾隻就加幾份分數和聲能
  const eaten = eatMothsNear(game.bat.x, game.bat.y);
  if (eaten > 0) {
    game.score += eaten * mothPoints * game.multiplier;
    addEnergy(eaten * CONFIG.moths.energy);
    playMoth();
  }

  // 5. 碰撞。除錯模式下按 K 也會直接死亡，方便 E 測試結算畫面
  if (batHitsWall(game.bat) || (game.debug && wasPressed('kill'))) die();
}

function update(dt) {
  game.time += dt;
  if (wasPressed('debug')) game.debug = !game.debug;
  if (wasPressed('mute')) toggleMute();

  if (game.mode === 'title' || game.mode === 'over') {
    if (wasPressed('start')) startGame();
  } else if (game.mode === 'play') {
    updatePlay(dt);
  } else if (game.mode === 'dead') {
    // TODO(A, 加分): 讓蝙蝠往下掉、畫面震一下
    updateSonar(dt, game.time);
    if (game.time - game.deathTime > CONFIG.death.delay) showResult();
  }

  endFrame();
}

function hudData() {
  return {
    score: Math.floor(game.score),
    distance: Math.floor(game.distance),
    multiplier: game.multiplier,
    energy: getEnergy(),
    energyMax: CONFIG.energy.max
  };
}

// ---------- 主迴圈
let lastTime = 0;

function frame(now) {
  // dt = 距離上一幀過了幾秒。上限 0.05 秒，避免切換分頁回來時一次跳太多
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  update(dt);
  render(game);
  if (game.mode === 'play' || game.mode === 'dead') updateHUD(hudData());

  requestAnimationFrame(frame);
}

function boot() {
  initInput();
  initRender(document.getElementById('screen'));
  initUI();
  initAudio();
  game.best = loadBest();
  resetWorld();
  updateWorld(game.cameraX);
  showScreen('title', { best: game.best });
  requestAnimationFrame((now) => {
    lastTime = now;
    requestAnimationFrame(frame);
  });
}

boot();