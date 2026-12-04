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
  // TODO(A, M2): 開場送一記免費的聲波，讓玩家看得到前方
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
  // 1. 前進：攝影機往右捲，蝙蝠固定在畫面左邊
  // TODO(A, M3): 速度隨難度變快（提示：utils.js 的 difficultyAt 和 byDifficulty）
  game.cameraX += game.speed * dt;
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
  // TODO(A, M3): 把飛行距離換算成公尺（CONFIG.score.pxPerMeter），每公尺得分 × 倍率
  // TODO(A, M3): 安靜越久倍率越高，每 multInterval 秒加一，最高 multMax，一發聲就歸零
  // TODO(A, M3): eatMothsNear() 吃到飛蛾時加分、addEnergy()、playMoth()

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
