// ---------- 輸入（負責人：A）
// 把鍵盤事件整理成兩種資訊，遊戲邏輯就不用直接處理 addEventListener：
//   1. 按住中的方向：input.up / input.down，放開才變回 false
//   2. 剛按下的動作：用 wasPressed('ping') 查詢，每一幀結束時由 endFrame() 清空
//
// 動作一覽：
//   'ping'  發聲         空白鍵
//   'start' 開始、重來   Enter 或空白鍵
//   'debug' 除錯模式     D
//   'kill'  直接死亡     K（只在除錯模式有效，方便測試結算畫面）
//   'mute'  開關聲音     M

export const input = { up: false, down: false };

const pressed = new Set();

// 按鍵代碼 → 動作名稱。一個鍵可以同時對應好幾個動作，由 main.js 依照目前模式決定要用哪個。
const ACTIONS = {
  Space: ['ping', 'start'],
  Enter: ['start'],
  KeyD: ['debug'],
  KeyK: ['kill'],
  KeyM: ['mute']
};

export function initInput() {
  window.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowUp' || e.code === 'KeyW') input.up = true;
    if (e.code === 'ArrowDown' || e.code === 'KeyS') input.down = true;
    // e.repeat 代表按住不放時自動重複觸發的事件，忽略它才不會一直發聲
    if (!e.repeat && ACTIONS[e.code]) {
      for (const action of ACTIONS[e.code]) pressed.add(action);
    }
    // 避免空白鍵和方向鍵讓頁面捲動
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'ArrowDown') e.preventDefault();
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowUp' || e.code === 'KeyW') input.up = false;
    if (e.code === 'ArrowDown' || e.code === 'KeyS') input.down = false;
  });

  // 切到別的視窗時，keyup 事件收不到，要自己把按鍵放開
  window.addEventListener('blur', () => {
    input.up = false;
    input.down = false;
  });

  // TODO(A, 加分): 滑鼠上下移動控制蝙蝠、點擊左鍵發聲
}

export function wasPressed(action) {
  return pressed.has(action);
}

export function endFrame() {
  pressed.clear();
}
