# 盲飛 像素版：開發規格

這份文件是全組的共同約定。開工前每個人都要讀完一次，之後遇到「這個該誰做」「這個函式要回傳什麼」時回來查。

各人的詳細任務在 [`docs/tasks/`](tasks/)，Git 操作在 [`docs/GIT.md`](GIT.md)。

## 1. 要做的遊戲

你是一隻在漆黑洞穴裡飛行的蝙蝠，看不到牆壁。按空白鍵發出叫聲，聲波打到牆壁會留下幾秒鐘的回聲點，你要記住剛剛「聽到」的地形，再安靜地飛過去。撞到牆就結束。

原版 `盲飛蝙蝠.html` 是玩法參考，**不要複製裡面的程式碼**。像素版的做法不同（格子地圖、射線步進），直接抄也接不上。

### 這次要做

- 自動往右飛，上下鍵控制高度
- 隨機生成、無限延伸的洞穴，越飛越窄
- 空白鍵發聲，聲波擴散後顯示回聲點，回聲點依距離上色並慢慢淡出
- 聲能：發聲要消耗，會慢慢回復
- 計分：飛越遠分越高，安靜越久倍率越高
- 飛蛾：吃到加分、補聲能
- 開始畫面、結算畫面、HUD、音效、最佳分數

### 這次不做（除非提早完成）

蓄力發聲、浮空岩塊、手機觸控、立體聲回聲、開始頁的自動飛行示範、線上排行榜。

## 2. 開發環境

1. 安裝 [VS Code](https://code.visualstudio.com/)，再從擴充功能裝 **Live Server**（作者 Ritwick Dey）。
2. 照 [`GIT.md`](GIT.md) 把專案 clone 下來。
3. 在 VS Code 打開專案資料夾，對 `game/index.html` 按右鍵 → **Open with Live Server**。

> 為什麼不能直接雙擊 `index.html`？因為我們用了 `import` / `export`（ES Modules），瀏覽器基於安全規定（同源政策），不允許從 `file://` 載入模組，一定要透過網頁伺服器開。Live Server 就是一個小型的本機網頁伺服器。

存檔後 Live Server 會自動重新整理頁面。

## 3. 檔案與負責人

```text
game/
├── index.html        E  頁面結構、開始和結算畫面、HUD
├── style.css         E  樣式
└── src/
    ├── main.js       A  進入點、主迴圈、遊戲模式切換、計分
    ├── input.js      A  鍵盤輸入
    ├── bat.js        A  蝙蝠移動、碰撞
    ├── world.js      B  地形生成與查詢
    ├── moths.js      B  飛蛾
    ├── sonar.js      C  發聲、回聲點、聲能
    ├── render.js     D  把所有東西畫到畫布上
    ├── sprites.js    D  像素圖資料
    ├── ui.js         E  切換畫面、更新 HUD
    ├── audio.js      E  音效
    ├── storage.js    E  最佳分數存檔
    ├── config.js     共用  所有遊戲數值（每人只改自己的區塊）
    └── utils.js      共用  clamp、lerp 等小工具
```

| 代號 | 角色 | 任務卡 |
|---|---|---|
| A | 核心與整合（也負責 Git 和 code review） | [A-core.md](tasks/A-core.md) |
| B | 地形 | [B-world.md](tasks/B-world.md) |
| C | 聲納 | [C-sonar.md](tasks/C-sonar.md) |
| D | 畫面 | [D-render.md](tasks/D-render.md) |
| E | 介面與音效 | [E-ui.md](tasks/E-ui.md) |

每個檔案開頭都有註解，寫著這個模組要做什麼、對其他模組承諾了哪些函式。檔案裡的 `TODO(B, M1)` 代表「B 要在 M1 完成的事」。

## 4. 座標與單位

```text
世界 x：0 ─────────── cameraX ──────────────────────── cameraX + 320 ──→ 無限延伸
                        ┌─────────────── 畫布 ───────────────┐
                        │ ←64→ B                             │  B = 蝙蝠
                        │                                    │  bat.x = cameraX + 64
                        └────────────────────────────────────┘
```

- **單位是像素**，指的是畫布 320×180 的像素。CSS 會把畫布放大到整個視窗，但程式裡一律用 320×180 思考。
- **世界座標**：x 從洞穴起點往右一直增加，y 從上往下 0 到 180。
- **畫布座標** = 世界座標 − `cameraX`（只有 x 要減，垂直方向不捲動）。
- **格子**：世界切成 4×4 像素的格子（`TILE = 4`），垂直方向共 45 格（`ROWS`）。像素換成格子用 `Math.floor(px / TILE)`。
- **時間**：一律用秒。`game.time` 是遊戲開啟後經過的秒數，`dt` 是這一幀和上一幀差幾秒。
- **蝙蝠的 (x, y)** 是牠的中心點。

## 5. 每一幀發生什麼

`main.js` 用 `requestAnimationFrame` 每秒呼叫約 60 次 `frame()`：

1. `update(dt)`：依照 `game.mode` 更新狀態
   - `'title'`、`'over'`：等玩家按 Enter 或空白鍵開始
   - `'play'`：前進 → 移動蝙蝠 → 生成地形和飛蛾 → 處理發聲 → 計分 → 碰撞檢查
   - `'dead'`：等 `CONFIG.death.delay` 秒後顯示結算畫面
2. `render(game)`：把整個畫面重畫一次
3. `updateHUD(...)`：更新 HTML 上的數字

```text
'title' ─按 Enter→ 'play' ─撞牆→ 'dead' ─等 1.2 秒→ 'over' ─按 Enter→ 'play'
```

## 6. 介面合約

介面合約就是模組之間的約定：**函式名稱、參數、回傳值、資料格式**。只要大家守住合約，就能各寫各的、最後接得起來。完整說明寫在每個檔案開頭的註解，下面是總表。

**合約不能自己改。** 需要改的話先找 A，A 會通知所有受影響的人。

| 模組 | 函式 | 說明 | 誰會呼叫 |
|---|---|---|---|
| world.js | `resetWorld()` | 回到開場狀態 | main |
| | `updateWorld(cameraX)` | 確保畫面附近的地形都已生成，丟掉後方的 | main |
| | `isSolid(tx, ty)` → `boolean` | 這一格是不是岩石 | bat、render |
| | `isSolidAt(px, py)` → `boolean` | 這個像素位置是不是岩石 | sonar、moths |
| moths.js | `resetMoths()` | 清空飛蛾 | main |
| | `updateMoths(cameraX, time)` | 生成、飛舞、丟掉後方的 | main |
| | `revealMoths(x, y, time)` | 聲波掃到哪些飛蛾 | main |
| | `eatMothsNear(x, y)` → `number` | 吃掉附近的飛蛾，回傳吃到幾隻 | main |
| | `getMoths()` → `Array` | 飛蛾陣列 | render |
| sonar.js | `resetSonar()` | 清空回聲、聲能回滿 | main |
| | `ping(x, y, time)` → `boolean` | 發聲，聲能不足回傳 `false` | main |
| | `updateSonar(dt, time)` | 回復聲能、清掉過期的回聲 | main |
| | `addEnergy(amount)` | 增加聲能 | main |
| | `getEchoes()` → `Array` | 回聲點陣列 | render |
| | `getWaves()` → `Array` | 聲波圈陣列 | render |
| | `getEnergy()` → `number` | 目前聲能 | main |
| bat.js | `createBat()` → `object` | 建立蝙蝠 | main |
| | `updateBat(bat, input, dt)` | 上下移動 | main |
| | `batHitsWall(bat)` → `boolean` | 有沒有撞牆 | main |
| render.js | `initRender(canvas)` / `render(game)` | 初始化、畫一幀 | main |
| ui.js | `initUI()` / `showScreen(name, data)` / `updateHUD(hud)` | 介面 | main |
| audio.js | `initAudio()` / `toggleMute()` / `playPing()` / `playFizzle()` / `playMoth()` / `playCrash()` | 音效 | main |
| storage.js | `loadBest()` → `number` / `saveBest(score)` | 最佳分數 | main |

### 共用的資料格式

```js
// 回聲點（sonar.js 產生，render.js 畫）
{ x, y, dist, revealTime, expireTime }

// 聲波圈（sonar.js 產生，render.js 畫）
{ x, y, startTime }

// 飛蛾（moths.js 產生，render.js 畫）
{ x, y, baseY, seenTime, eaten }

// HUD 資料（main.js 產生，ui.js 顯示）
{ score, distance, multiplier, energy, energyMax }
```

## 7. 時程

目標兩週完成，**M2 是保底線**：只要做到 M2，就有一個能玩、能交的遊戲。如果只剩一週，就做到 M2，再挑幾個 M3 項目。

| 里程碑 | 時間 | 完成時遊戲長怎樣 |
|---|---|---|
| M0 骨架 | 已完成 | 能開、迴圈會跑、除錯模式看得到平直的洞穴 |
| M1 看得見的洞穴 | 第 1～4 天 | 除錯模式下看得到隨機洞穴，蝙蝠是像素圖，撞牆會死，開始和結算畫面設計好 |
| **M2 盲飛（保底）** | 第 5～7 天 | 牆壁隱藏，靠聲波回聲點飛行，有發聲和撞牆音效，洞穴會變窄、有鐘乳石 |
| M3 好玩 | 第 8～11 天 | 聲能、分數、倍率、飛蛾、速度變快、HUD 完整、最佳分數 |
| M4 完成 | 第 12～14 天 | 修 bug、調數值、美術打磨、準備展示。第 14 天程式碼凍結 |

每個里程碑結束時，A 會把大家的 PR 合進 `main`，全組一起玩一次（大約 30 分鐘的線上或實體會議），確認沒問題再往下走。

### 工時預估

| 角色 | 核心任務 | 加分項 |
|---|---|---|
| A | 程式約 8 小時，整合和 review 約 8 小時 | 視情況 |
| B | 約 14 小時 | 約 4 小時 |
| C | 約 12 小時 | 約 4 小時 |
| D | 約 12 小時（含畫像素圖） | 約 4 小時 |
| E | 約 14 小時 | 約 4 小時 |

另外每人約 2 小時開會。核心任務做完就算達標，加分項有空再做，總時數不會超過 30 小時。

## 8. 協作規則

1. **只改自己負責的檔案。** 需要別人的檔案改東西，請對方改。
2. `config.js` 和 `utils.js` 是共用檔案：只改自己的區塊。要新增共用函式，先在群組說一聲。
3. **介面合約不能自己改**，要改先找 A。
4. 每完成一小步就 commit，一個任務完成就開 Pull Request 給 A。開 PR 前確認：遊戲能跑、瀏覽器主控台（F12 → Console）沒有紅字。
5. 每天開工前，先把 `main` 的最新進度更新到自己的分支（見 [`GIT.md`](GIT.md)）。
6. 卡關超過 30 分鐘就在群組問，不要一個人悶著。

## 9. 除錯工具

| 工具 | 用法 |
|---|---|
| 除錯模式 | 遊戲中按 <kbd>D</kbd>，把所有岩石畫出來。不用等聲納完成就能檢查地形和碰撞 |
| 直接死亡 | 除錯模式下按 <kbd>K</kbd>，馬上進入死亡流程，方便測試結算畫面 |
| 查看狀態 | 按 F12 打開主控台，輸入 `game` 就能看到整個遊戲狀態，例如 `game.bat.y` |
| 印出數值 | 在程式裡寫 `console.log(...)`，結果會出現在主控台。PR 前記得刪掉 |

## 10. 怎麼問 Claude

這個專題的目的是自己學會寫，所以問 Claude 的時候請用「家教模式」。可以直接複製這段開頭：

```text
我在做一個課程專題，我負責 ___ 模組（檔案：___）。
我想學會自己寫，請不要直接給我完整的程式碼。
請先給我觀念上的提示；如果我還是不懂，再給虛擬碼；最後才給小段程式碼並解釋每一行。

我想做的是：___
我試過：___（貼上你的程式碼）
發生的狀況：___（貼上錯誤訊息，或描述畫面上看到什麼）
```

拿到的程式碼，你要能解釋給組員聽，期末展示時可能會被問到。你也可以請 Claude 幫你 review 寫好的程式碼，找出問題和可以改進的地方。
