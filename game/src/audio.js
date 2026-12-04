// ---------- 音效（負責人：E）
// 用 Web Audio API 即時合成音效，不需要任何音檔。像素風很適合「嗶嗶」的電子音。
//
// 對其他模組的承諾（main.js 會在對應的時機呼叫，目前都是空的）：
//   initAudio()    遊戲開啟時呼叫一次
//   toggleMute()   開關聲音
//   playPing()     發聲
//   playFizzle()   聲能不足，發聲失敗
//   playMoth()     吃到飛蛾
//   playCrash()    撞牆
//
// 注意：瀏覽器規定，聲音必須在使用者按鍵或點擊「之後」才能開始播放。
// 所以 initAudio() 裡不能直接建立 AudioContext，要先等使用者第一次按鍵，
// 提示：window.addEventListener('keydown', ..., { once: true })

export function initAudio() {
  // TODO(E, M2): 等使用者第一次按鍵後，建立 AudioContext
}

export function toggleMute() {
  // TODO(E, M4): 開關聲音，並記住設定（可以用 storage.js）
}

export function playPing() {
  // TODO(E, M2): 發聲的音效。提示：OscillatorNode 的頻率從高滑到低，就會很像蝙蝠叫
}

export function playFizzle() {
  // TODO(E, M3): 聲能不足的音效，聽起來要像「失敗」
}

export function playMoth() {
  // TODO(E, M3): 吃到飛蛾的音效，聽起來要像「得分」
}

export function playCrash() {
  // TODO(E, M2): 撞牆的音效
}
