// ---------- 存檔（負責人：E）
// 用瀏覽器的 localStorage 記住最佳分數，關掉網頁再打開也還在。
//
// 對其他模組的承諾：
//   loadBest()        讀出最佳分數，沒有存過就回傳 0
//   saveBest(score)   存入新的最佳分數
//
// 注意：無痕模式或某些瀏覽器設定下，localStorage 可能會丟出錯誤，記得用 try...catch 包起來。

const BEST_KEY = 'echo-pixel-best';

export function loadBest() {
  // TODO(E, M3): 從 localStorage 讀出 BEST_KEY。存的是字串，要轉成數字
  return 0;
}

export function saveBest(score) {
  // TODO(E, M3): 把 score 存進 localStorage 的 BEST_KEY
}
