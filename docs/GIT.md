# Git 新手流程

不熟 Git 沒關係，照這份做就好。我們用 **GitHub Desktop**，全程點按鈕，不用打指令。

## 幾個名詞

| 名詞 | 意思 |
|---|---|
| repo | 專案資料夾，放在 GitHub 上大家共用 |
| clone | 把 repo 複製一份到自己電腦 |
| branch（分支） | 自己的工作區。在自己的分支上怎麼改都不會影響別人 |
| commit | 存一個進度點，附一句說明。之後可以回到任何一個進度點 |
| push | 把自己電腦上的 commit 上傳到 GitHub |
| pull | 把 GitHub 上的新進度下載到自己電腦 |
| Pull Request（PR） | 請 A 把你分支的成果合併到 `main` |
| `main` | 主分支，放「大家都確認過、能跑」的版本 |

## 第一次設定（約 20 分鐘）

1. 註冊 [GitHub](https://github.com/) 帳號，把帳號名稱告訴 A。
2. A 邀請你之後，你會收到 email，點連結接受邀請。
3. 安裝 [GitHub Desktop](https://desktop.github.com/)，用 GitHub 帳號登入。
4. GitHub Desktop：**File → Clone repository**，選 `Echo-Flight`，選一個放專案的資料夾，按 Clone。
5. 建立自己的分支：上方 **Current Branch → New Branch**，名稱照下表，Create branch from 選 `main`，然後按上方的 **Publish branch**。

| 角色 | 分支名稱 |
|---|---|
| B | `b-world` |
| C | `c-sonar` |
| D | `d-render` |
| E | `e-ui` |

6. 在 GitHub Desktop 按 **Open in Visual Studio Code**，用 Live Server 打開 `game/index.html`，看到遊戲就成功了。

## 每天的流程

### 開工前：拿到最新進度

1. GitHub Desktop 確認上方 Current Branch 是**你自己的分支**。
2. 按 **Fetch origin**。
3. 選單 **Branch → Update from main**，把 `main` 上別人已經合併的進度拿過來。

### 寫程式：每完成一小步就 commit

1. 在 VS Code 寫程式、存檔、在瀏覽器確認沒問題。
2. 回到 GitHub Desktop，左邊會列出你改過的檔案。**確認只有你負責的檔案**，不是你的就不要勾。
3. 左下角 Summary 寫一句說明，按 **Commit to 你的分支**。
4. 按上方 **Push origin** 上傳。

一小步就 commit 一次，例如「完成 drawSprite」「蝙蝠改用像素圖」。不要累積一整天才 commit 一次。

**commit 說明的寫法**：用中文寫「做了什麼」，前面加模組名稱。

```text
地形：加入隨機漫步的洞穴
聲納：射線碰到岩石會產生回聲點
畫面：修正回聲點淡出時影響到蝙蝠的問題
```

### 完成一個任務：開 Pull Request

1. 確認遊戲能跑、主控台（F12 → Console）沒有紅字、已經 push。
2. GitHub Desktop 按 **Create Pull Request**（或 **Preview Pull Request**），會打開 GitHub 網頁。
3. 標題寫這次完成了什麼，內容寫：
   - 做了哪些事
   - 怎麼測試（例如「開除錯模式飛 3 分鐘，洞穴沒有中斷」）
   - 有沒有不確定、想請 A 特別看的地方
4. 按 **Create pull request**，在群組通知 A。
5. A 可能會留言請你修改。修改後一樣 commit、push，PR 會自動更新，不用重開。
6. A 合併之後，你繼續在自己的分支工作就好，記得隔天開工前做 **Update from main**。

## 遇到問題

| 狀況 | 怎麼辦 |
|---|---|
| 出現 conflict（衝突） | 先不要亂按，截圖給 A。只要大家都只改自己的檔案，幾乎不會遇到 |
| 不小心改到別人的檔案 | commit 前在左邊清單對那個檔案按右鍵 → **Discard changes**，把它還原 |
| 改爛了想回到上次 commit | 對改壞的檔案按右鍵 → **Discard changes**。注意：還沒 commit 的修改會消失 |
| 不小心 commit 到 `main` | 不要 push，找 A |
| Push 被拒絕 | 先按 Fetch origin，再 push 一次。還是不行就找 A |

## 不要做的事

- 不要直接 commit 到 `main`，一律從自己的分支開 PR
- 不要改別人負責的檔案
- 不要使用 force push
- 不要 commit 跟專案無關的檔案（例如自己的筆記、測試圖片）
