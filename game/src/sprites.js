// ---------- 像素圖（負責人：D）
// 每張圖是一個字串陣列，一個字元代表一個像素：
//   '.' 是透明，其他字元查 palette 決定顏色。
// 可以先在 Piskel（https://www.piskelapp.com/）之類的線上工具畫好，再照著抄成字串。

import { CONFIG } from './config.js';

export const BAT_PALETTE = {
  '#': CONFIG.colors.bat,        // 身體
  'o': CONFIG.colors.background  // 眼睛
};

// 蝙蝠的動畫影格，13 × 7 像素
export const BAT_FRAMES = [
  [
    '#...........#',
    '##...#.#...##',
    '###..###..###',
    '.####o#o####.',
    '..#########..',
    '.....###.....',
    '......#......'
  ]
  // TODO(D, M1): 再畫一張翅膀往下的影格，兩張輪流就會有拍翅膀的感覺
];

// TODO(D, M3): 飛蛾的像素圖 MOTH_FRAMES

export function drawSprite(ctx, sprite, palette, x, y) {
  // TODO(D, M1): 逐列、逐字元讀 sprite，不是 '.' 的字元，
  //   就用 palette 對應的顏色畫一個 1 × 1 的方塊（ctx.fillRect）。
  //   x, y 是這張圖左上角在畫布上的位置，記得取整數。
}
