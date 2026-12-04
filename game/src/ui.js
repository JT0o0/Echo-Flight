// ---------- 介面（負責人：E）
// 開始畫面、結算畫面、遊戲中的 HUD 都是 HTML 元素，蓋在畫布上面。
// 元素寫在 index.html，樣式寫在 style.css，這個檔案負責切換顯示和更新數字。
//
// 對其他模組的承諾：
//   initUI()                 抓好需要的 HTML 元素
//   showScreen(name, data)   切換畫面，name 是 'title'、'play' 或 'over'
//   updateHUD(hud)           遊戲中每一幀呼叫，更新 HUD 上的數字
//
// showScreen 收到的 data：
//   'title' → { best }
//   'over'  → { score, distance, best, isNewBest }
//
// updateHUD 收到的 hud：
//   { score, distance, multiplier, energy, energyMax }

const $ = (id) => document.getElementById(id);
let el = {};

export function initUI() {
  el = {
    title: $('screen-title'),
    over: $('screen-over'),
    hud: $('hud'),
    hudScore: $('hud-score'),
    overScore: $('over-score')
  };
}

export function showScreen(name, data = {}) {
  el.title.hidden = name !== 'title';
  el.over.hidden = name !== 'over';
  el.hud.hidden = name !== 'play';

  // 暫代版本：結算畫面只顯示分數。
  if (name === 'over') el.overScore.textContent = data.score;

  // TODO(E, M1): 開始畫面顯示最佳分數
  // TODO(E, M3): 結算畫面顯示距離、最佳分數，破紀錄時特別標示
}

export function updateHUD(hud) {
  // 暫代版本：只顯示分數。
  el.hudScore.textContent = hud.score;

  // TODO(E, M3): 顯示距離、倍率、聲能條（聲能低於 CONFIG.energy.lowWarning 時變色提醒）
}
