# A：核心與整合

| 項目 | 內容 |
|---|---|
| 負責檔案 | `main.js`、`input.js`、`bat.js`，`config.js` 的共用和核心區塊 |
| 另外負責 | GitHub repo 管理、合併 PR、code review、里程碑會議 |
| 會學到 | 遊戲主迴圈與 `dt`、狀態機、方框對格子的碰撞、Git 協作與 code review |
| 預估工時 | 程式約 8 小時，整合和 review 約 8 小時 |

## 開工前

- [ ] 把 M0 骨架 commit 並推到 GitHub
- [ ] 在 GitHub repo 的 Settings → Collaborators 邀請四位組員
- [ ] （建議）Settings → Branches 幫 `main` 加保護規則：必須透過 Pull Request 才能合併
- [ ] 開工會議（約 1 小時）：帶大家裝好 VS Code、Live Server、GitHub Desktop，每個人都 clone 下來、用 Live Server 跑起來，建立自己的分支
- [ ] 讀懂 `main.js` 的整體流程，你是唯一需要看懂所有模組怎麼接起來的人

## M1：看得見的洞穴（第 1～4 天）

- [ ] `updateBat`：限制 `bat.y`，不要超出畫面上下緣（`CONFIG.bat.edgeMargin`）
- [ ] `updateBat`：每一幀累加 `bat.flap`，給 D 做翅膀動畫
- [ ] `batHitsWall`：蝙蝠的碰撞方框碰到任何岩石格就回傳 `true`

**驗收**：除錯模式下，B 的隨機地形一碰到就會死；離牆還有一兩個像素時不會誤判。

## M2：盲飛（第 5～7 天）

- [ ] `startGame`：開場送一記免費的聲波，讓玩家看得到前方（不扣聲能，也不算進「上次發聲時間」）
- [ ] 合併 B、C、D、E 的 PR，確認關掉除錯模式後只靠聲波也能玩

**驗收**：全組會議時，每個人都能在不開除錯模式的情況下飛超過 30 秒。

## M3：好玩（第 8～11 天）

- [ ] 前進速度隨難度變快：`CONFIG.speed`、`difficultyAt`、`byDifficulty`
- [ ] 飛行距離換算成公尺（`CONFIG.score.pxPerMeter`），每公尺得分 × 倍率
- [ ] 倍率：每安靜 `multInterval` 秒加一，最高 `multMax`，一發聲就歸零
- [ ] 吃飛蛾：`eatMothsNear` 有吃到時加分（`mothPoints` × 倍率）、`addEnergy`、`playMoth`

**驗收**：分數會隨距離增加；安靜飛行時 HUD 上的倍率會往上跳；發聲後倍率回到 ×1。

## M4：完成（第 12～14 天）

- [ ] 跟全組一起調數值，讓前 30 秒簡單、之後漸漸變難
- [ ] 準備展示：每個人講自己的模組，你講整體架構和合作方式

## 加分項

- 慣性：`vy` 慢慢靠近目標速度，移動起來更滑順
- 滑鼠控制：滑鼠上下移動控制高度、左鍵發聲
- 死亡時蝙蝠往下掉，畫面震一下
- 暫停：按 <kbd>P</kbd> 暫停；切到別的分頁時自動暫停（`visibilitychange` 事件）

## 提示

- **`dt` 的意義**：每一幀的時間不固定，所以移動量一律寫成「速度 × dt」。這樣電腦快慢不同，遊戲速度還是一樣。
- **碰撞**：先算出碰撞方框的左、右、上、下邊（像素），換成格子座標，就知道方框蓋到哪幾欄、哪幾列，兩層迴圈逐格問 `isSolid`。小心右邊和下邊剛好落在格線上的情況。
- **倍率**：「安靜了幾秒」= `game.time - game.lastPingTime`，倍率不需要另外計時。

## Code review 檢查清單

組員開 PR 時，照這幾點看：

- [ ] 只改了自己負責的檔案（`config.js` 只改自己的區塊）
- [ ] 沒有動到介面合約（函式名稱、參數、回傳值、資料格式）
- [ ] 拉下來跑得起來，主控台沒有紅字
- [ ] 沒有留下測試用的 `console.log`
- [ ] 變數名稱看得懂，複雜的地方有註解

review 時多問「為什麼這樣寫」，讓組員自己說明，比直接改掉更有幫助。
