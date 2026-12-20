// ---------- 遊戲設定（大家共用）
// 所有可以調整的數值都放在這裡，改完存檔、重新整理瀏覽器就會生效。
//
// 單位：
//   距離 = 像素（指內部解析度 320×180 的像素，不是螢幕像素）
//   時間 = 秒
//   cave 區塊的數值單位是「格」，一格 = TILE 像素
//
// [起點, 終點] 的寫法代表「隨難度從起點漸變到終點」，用 utils.js 的 byDifficulty() 取值。
//
// 規則：只改你自己負責的區塊。想改別人的區塊，先跟對方說一聲。

export const CONFIG = {
  // ===== 共用（A） =====
  screen: { width: 320, height: 180 },  // 內部解析度，畫面會整數倍放大顯示
  tile: 4,                               // 一格是幾像素

  difficulty: {
    startDistance: 300,   // 飛過這個 x 之後才開始變難
    rampDistance: 12000   // 再飛多遠達到最高難度
  },

  // ===== 核心：蝙蝠、速度、計分（A） =====
  bat: {
    screenX: 64,          // 蝙蝠固定在畫面左緣往右第幾個像素
    width: 13,             // 碰撞方框寬
    height: 15,            // 碰撞方框高
    moveSpeed: 100,       // 上下移動速度（像素/秒）
    edgeMargin: 2         // 離畫面上下緣至少幾像素
  },
  speed: [55, 120],       // 前進速度（像素/秒）[起點, 終點]
  score: {
    pxPerMeter: 10,       // 幾像素算 1 公尺
    multInterval: 1.5,    // 每安靜幾秒倍率加一
    multMax: 5,           // 倍率上限
    mothPoints: 20        // 每隻飛蛾的基礎分數，會再乘倍率
  },
  death: {
    delay: 1.2            // 撞牆後幾秒顯示結算畫面
  },

  // ===== 地形（B） =====
  world: {
    generateAhead: 160,   // 畫面右緣之外先生成多遠，要大於 sonar.radius
    keepBehind: 160       // 畫面左緣之外保留多遠，要大於 sonar.radius - bat.screenX
  },
  cave: {
    startGap: 30,         // 開場洞高（格）
    gap: [30, 12],        // 洞高（格）[起點, 終點]
    maxStep: 1,           // 洞的中心每一欄最多上下移動幾格
    edgeMargin: 2,        // 洞壁離世界上下緣至少幾格
    straightColumns: 40   // 開場有幾欄是直線，讓玩家暖身
  },
  spikes: {
    every: [30, 12],      // 平均每隔幾欄出現一根鐘乳石或石筍 [起點, 終點]
    length: [0.3, 0.6],   // 長度佔洞高的比例 [最短, 最長]
    halfWidth: [1, 3]     // 半寬（格）[最小, 最大]
  },
  moths: {
    firstX: 500,          // 第一隻飛蛾出現的 x
    spacing: [200, 420],  // 飛蛾間距 [最小, 最大]
    eatRadius: 8,         // 離蝙蝠多近算吃到
    sway: 4,              // 上下飛舞的幅度
    energy: 20            // 吃一隻回復多少聲能
  },

  // ===== 聲納（C） =====
  sonar: {
    radius: 130,          // 聲波能傳多遠
    rays: 160,            // 射線數量，越多回聲點越密
    step: 1,              // 射線每次往前走幾像素
    waveSpeed: 260,       // 聲波擴散速度（像素/秒）
    echoLife: 2.6         // 回聲點亮起後停留幾秒
  },
  energy: {
    max: 100,             // 聲能上限
    regen: 7,             // 每秒回復多少
    pingCost: 22,         // 每次發聲消耗多少
    lowWarning: 25        // 低於這個值時 HUD 要提醒玩家
  },

  // ===== 畫面（D） =====
  colors: {
    background: '#0a0f1f',
    debugWall: '#3a3550',
    bat: '#0f0020',
    eyes: '#ff4444',
    shadow: '#3c3c3c',
    moth: '#d7ffa9',
    mothglow: '#819070',
    crash: '#e46600',
    echo: ['#ff002b', '#d7063f', '#b00b53', '#881167', '#60167b']  // 由近到遠
  }
};

// 常用的衍生數值，直接 import 就能用
export const TILE = CONFIG.tile;
export const SCREEN_W = CONFIG.screen.width;
export const SCREEN_H = CONFIG.screen.height;
export const ROWS = SCREEN_H / TILE;  // 世界有幾列格子（45）
