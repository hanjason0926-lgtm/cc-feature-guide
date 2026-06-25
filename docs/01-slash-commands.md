# 內建斜線指令 (Slash Commands)

> 本篇指令集已對照官方指令參考(code.claude.com/docs/en/commands)核對,涵蓋官方「All commands」表的每一個內建指令與常見 bundled skill 指令;標「(Skill)」者為內建技能、其餘為內建指令,別名以括號標示。
> 非斜線的觸發(`!` shell、`@` 檔案、`#` 記憶、think/ultracode 關鍵字等)請見 `14-text-triggers.md`。

## 斜線指令選單 / (叫出所有指令與 Skill)

**指令怎麼下(範例)**
```
在輸入框開頭打 /
例如:
/
/he   (打 / 後接字母可即時過濾,例如過濾出 /help)
```

**使用情境大綱**
在互動模式下打 / 就會跳出可用指令清單:內建指令、Skill、Plugin 與 MCP server 提供的指令都在這裡。打 / 後接字母可即時過濾。

**使用情境範例**
想看有哪些指令可用又記不得名字時,直接在 PowerShell 跑起來的 Claude Code 輸入框打 /,選單會列出 built-in 指令、bundled/使用者自訂 Skill,以及 plugin、MCP server 貢獻的指令。文件原文:Type / in Claude Code to see all available commands, or type / followed by any letters to filter.

---

## /help 說明與指令列表

**指令怎麼下(範例)**
```
/help
```

**使用情境大綱**
顯示說明與可用指令。

**使用情境範例**
忘記有哪些指令可用,輸入 /help 查看。

---

## /powerup 互動功能教學

**指令怎麼下(範例)**
```
/powerup
```

**使用情境大綱**
透過附動畫示範的快速互動課程探索 Claude Code 功能。

**使用情境範例**
想快速學會還沒用過的功能,輸入 /powerup 看互動教學。

---

## /release-notes 檢視更新日誌

**指令怎麼下(範例)**
```
/release-notes
```

**使用情境大綱**
以互動式版本挑選器檢視 changelog,可選特定版本看其發行說明或顯示全部。

**使用情境範例**
想知道最近版本改了什麼,輸入 /release-notes 挑版本看。

---

## /clear 清空脈絡開新對話

**指令怎麼下(範例)**
```
/clear
/clear bugfix-session
```

**使用情境大綱**
開一個空脈絡的新對話,舊對話仍保留在 /resume。別名 /reset、/new。

**使用情境範例**
上一個任務做完要開全新任務但保留專案記憶,輸入 /clear;想標記舊對話就加名字。

---

## /reset(/clear 別名)

**指令怎麼下(範例)**
```
/reset
```

**使用情境大綱**
清空 context 開新對話但保留專案記憶,/reset 與 /new 都是 /clear 的別名。

**使用情境範例**
前一個任務做完、context 已雜,想換新題目又不想關掉 CLI,輸入 /reset 開乾淨對話;舊對話仍可在 /resume 找回。

---

## /new(/clear 別名)

**指令怎麼下(範例)**
```
/new
/new 重構登入流程
```

**使用情境大綱**
開新對話、清空 context 的 /clear 別名,可附上新對話標籤。

**使用情境範例**
想開一條全新對話脈絡處理另一個 feature,輸入 /new 即可,效果等同 /clear。

---

## /resume 回復對話

**指令怎麼下(範例)**
```
/resume
/resume bugfix-session
```

**使用情境大綱**
以 ID 或名稱回復對話,或開 session 挑選器;背景 session 會標 bg。別名 /continue。

**使用情境範例**
想回到先前的某次對話繼續,輸入 /resume 從挑選器選。

---

## /continue(/resume 別名)

**指令怎麼下(範例)**
```
/continue
/continue my-session
```

**使用情境大綱**
以 ID/名稱續接對話或開 session 選擇器,/continue 是 /resume 的別名。

**使用情境範例**
想回到先前某段對話,輸入 /continue 開選擇器,背景 session 會標 bg。

---

## /branch 對話分支

**指令怎麼下(範例)**
```
/branch try-different-approach
```

**使用情境大綱**
在目前對話的這個點建立分支,讓你嘗試不同方向又不失去原對話;可用 /resume 回到原本的。

**使用情境範例**
目前方向卡住想試另一種解法但不想丟掉現有討論,輸入 /branch 切到副本去試。

---

## /fork 分叉子代理

**指令怎麼下(範例)**
```
/fork investigate the failing CI job
```

**使用情境大綱**
生成繼承完整對話的背景子代理去處理指示,你同時繼續工作,結果完成後回到你的對話。v2.1.161 前是 /branch 別名。

**使用情境範例**
想丟一個副任務給背景代理而自己繼續主線,輸入 /fork 加上指示。

---

## /rewind 倒帶/檢查點

**指令怎麼下(範例)**
```
/rewind
```

**使用情境大綱**
把對話與/或程式碼倒回先前的點,或從選定訊息開始摘要。別名 /checkpoint、/undo。

**使用情境範例**
剛才的改動走偏了想回到之前狀態,輸入 /rewind 回檢查點。

---

## /checkpoint(/rewind 別名)

**指令怎麼下(範例)**
```
/checkpoint
```

**使用情境大綱**
把對話與/或程式碼回退到先前 checkpoint,/checkpoint 與 /undo 都是 /rewind 的別名。

**使用情境範例**
剛才幾步改壞了想還原,輸入 /checkpoint 開回退選單挑還原點。

---

## /undo(/rewind 別名)

**指令怎麼下(範例)**
```
/undo
```

**使用情境大綱**
回退程式碼/對話到先前狀態的 /rewind 別名。

**使用情境範例**
想撤銷 Claude 上一輪的編輯,直覺打 /undo 即可開回退選單。

---

## /compact 壓縮對話脈絡

**指令怎麼下(範例)**
```
/compact
/compact focus on the auth changes
```

**使用情境大綱**
用摘要壓縮目前對話以釋放脈絡,可選帶聚焦指示。

**使用情境範例**
對話很長脈絡快滿了但想繼續同一對話,輸入 /compact,或加上 focus 指示讓摘要聚焦特定主題。

---

## /recap 產生 session 摘要

**指令怎麼下(範例)**
```
/recap
```

**使用情境大綱**
隨時產生目前 session 的一行摘要。

**使用情境範例**
離開一下回來想快速回想做到哪,輸入 /recap。

---

## /rename 重新命名 session

**指令怎麼下(範例)**
```
/rename db-migration
/rename
```

**使用情境大綱**
重新命名目前 session 並顯示在提示列;不給名字則依對話歷史自動產生。

**使用情境範例**
想給這個 session 一個好認的名字,輸入 /rename db-migration。

---

## /export 匯出對話

**指令怎麼下(範例)**
```
/export
/export session-notes.txt
```

**使用情境大綱**
把目前對話匯出成純文字;帶檔名直接寫入,不帶則開對話框複製或存檔。

**使用情境範例**
想把這次討論存成檔案留底,輸入 /export session-notes.txt。

---

## /copy 複製回應

**指令怎麼下(範例)**
```
/copy
/copy 2
```

**使用情境大綱**
複製最後一則助理回應到剪貼簿;傳數字 N 複製倒數第 N 則;有程式碼區塊時出現挑選器。在挑選器按 w 可把選取內容寫到檔案而非剪貼簿,SSH 連線下特別實用。

**使用情境範例**
想把 Claude 剛回的內容貼到別處,輸入 /copy;要倒數第二則就 /copy 2;透過 SSH 沒有共用剪貼簿時,在挑選器按 w 寫到檔案。

---

## /background 背景化 session

**指令怎麼下(範例)**
```
/background
/bg continue running the test suite
```

**使用情境大綱**
把目前 session 轉成背景代理執行並釋放終端機。別名 /bg。

**使用情境範例**
長時間跑的任務想讓終端機空出來做別的,輸入 /background 讓它在背景跑,之後用 claude agents 監看。

---

## /bg(/background 別名)

**指令怎麼下(範例)**
```
/bg
/bg 先把這個測試跑完再回報
```

**使用情境大綱**
把目前 session 卸載成背景 agent 並釋放終端機,/bg 是 /background 的官方別名。

**使用情境範例**
手上的長任務想丟到背景繼續跑,自己騰出終端機做別的事,輸入 /bg(可選擇再附一句指令)讓 session 轉為背景執行,之後用 claude agents 監看。

---

## /tasks 管理背景工作

**指令怎麼下(範例)**
```
/tasks
```

**使用情境大綱**
檢視與管理在背景執行的所有東西。也可用 /bashes。

**使用情境範例**
想看目前有哪些背景任務在跑,輸入 /tasks。

---

## /bashes 背景 shell 管理

**指令怎麼下(範例)**
```
/bashes
```

**使用情境大綱**
檢視與管理目前在背景執行的 shell / 任務。

**使用情境範例**
背景跑了一個長時間 render,/bashes 查看狀態或結束它。

---

## /stop 停止背景 session

**指令怎麼下(範例)**
```
/stop
```

**使用情境大綱**
停止目前的背景 session;僅在附掛背景 session 時可用,transcript 與 worktree 會保留。要 detach 不停止用 /exit。

**使用情境範例**
附掛到一個背景 session 後想直接結束它,輸入 /stop。

---

## /exit 離開 CLI

**指令怎麼下(範例)**
```
/exit
```

**使用情境大綱**
離開 CLI;在已附掛的背景 session 中會改為 detach 而 session 繼續執行。別名 /quit。

**使用情境範例**
做完想關掉 Claude Code,輸入 /exit。

---

## /quit(/exit 別名)

**指令怎麼下(範例)**
```
/quit
```

**使用情境大綱**
離開 CLI 的 /exit 別名;在背景 session 中則是 detach 而 session 續跑。

**使用情境範例**
想關掉目前 CLI,習慣打 /quit 也可以,等同 /exit。

---

## /config 設定介面

**指令怎麼下(範例)**
```
/config
/config theme=dark
/config model=sonnet
```

**使用情境大綱**
開啟設定介面調整主題、模型、輸出風格等。v2.1.181 起可直接傳 key=value 設定(例 /config thinking=false),不必開介面;v2.1.182 起再支援具名簡寫鍵,如 /config theme=dark、/config model=sonnet。key=value 形式在非互動模式(-p)與 Remote Control 也可用。跑 /config --help 可列出所有可設定的 key。別名 /settings。

**使用情境範例**
想直接把主題改成深色不開介面,輸入 /config theme=dark(具名簡寫鍵需 v2.1.182 起)。

---

## /settings(/config 別名)

**指令怎麼下(範例)**
```
/settings
/settings theme=dark
```

**使用情境大綱**
開啟設定介面或直接以 key=value 改設定,/settings 是 /config 的官方別名。

**使用情境範例**
想調主題或模型卻記不得是 /config,輸入 /settings 一樣會開設定面板;或 /settings model=sonnet 直接設好不開介面。

---

## /update-config 更新設定 (Skill)

**指令怎麼下(範例)**
```
/update-config
例:/update-config 允許所有 npm 指令免確認
```

**使用情境大綱**
以自然語言修改 settings.json(權限、env、hooks 等)的設定型指令。

**使用情境範例**
想讓 git status 之類唯讀指令不再每次跳權限確認,用 /update-config 加白名單。

---

## /theme 切換主題

**指令怎麼下(範例)**
```
/theme
```

**使用情境大綱**
變更色彩主題,含 auto、明暗變體、色盲友善、ANSI 主題與自訂主題;可選 New custom theme 建立新主題。

**使用情境範例**
想換成深色或建立自訂主題,輸入 /theme 選擇。

---

## /color 設定提示列顏色

**指令怎麼下(範例)**
```
/color blue
/color default
```

**使用情境大綱**
設定本次 session 的提示列顏色,完整八色為 red、blue、green、yellow、purple、orange、pink、cyan;default 重設,無參數隨機。連著 Remote Control 時,顏色會同步到 claude.ai/code。

**使用情境範例**
同時開多個終端機想用顏色區分這個 session,輸入 /color blue;若已開遠端控制,同樣顏色會出現在 claude.ai/code 上。

---

## /statusline 設定狀態列

**指令怎麼下(範例)**
```
/statusline
/statusline show git branch and model
```

**使用情境大綱**
設定 Claude Code 的 status line;描述你要的內容,或無參數從你的 shell prompt 自動設定。

**使用情境範例**
想讓狀態列顯示 git 分支與模型,輸入 /statusline 加上描述。

---

## /tui 設定終端 UI 渲染

**指令怎麼下(範例)**
```
/tui fullscreen
/tui default
```

**使用情境大綱**
設定終端 UI 渲染器並帶著對話重新啟動;fullscreen 啟用無閃爍 alt-screen 渲染器;無參數印出目前渲染器。

**使用情境範例**
想用無閃爍的全螢幕渲染,輸入 /tui fullscreen。

---

## /focus 聚焦檢視

**指令怎麼下(範例)**
```
/focus
```

**使用情境大綱**
切換聚焦檢視,只顯示你最後的 prompt、單行工具呼叫摘要與最終回應;僅 fullscreen 渲染可用。

**使用情境範例**
畫面太雜想只看最後的問答,輸入 /focus 切到精簡視圖。

---

## /scroll-speed 調滾輪速度

**指令怎麼下(範例)**
```
/scroll-speed
```

**使用情境大綱**
互動調整滑鼠滾輪捲動速度,附可預覽的尺規;僅 fullscreen 渲染可用,JetBrains IDE 終端機不可用。

**使用情境範例**
覺得捲動太快或太慢,輸入 /scroll-speed 邊預覽邊調。

---

## /keybindings 開鍵盤快捷檔

**指令怎麼下(範例)**
```
/keybindings
```

**使用情境大綱**
開啟你的鍵盤快捷鍵設定檔。

**使用情境範例**
想自訂快捷鍵或加 chord 綁定,輸入 /keybindings 編輯。

---

## /keybindings-help 快捷鍵說明 (Skill)

**指令怎麼下(範例)**
```
/keybindings-help
```

**使用情境大綱**
查看與自訂鍵盤快捷鍵(~/.claude/keybindings.json)。

**使用情境範例**
想把送出鍵改掉或加 chord 組合鍵,先 /keybindings-help 看怎麼綁。

---

## /terminal-setup 設定終端機鍵綁定

**指令怎麼下(範例)**
```
/terminal-setup
```

**使用情境大綱**
設定 Shift+Enter 等快捷的終端機鍵綁定;僅在需要的終端機(如 VS Code、Cursor、Zed 等)顯示。

**使用情境範例**
在 VS Code 終端機想用 Shift+Enter 換行,輸入 /terminal-setup 安裝綁定。

---

## /voice 語音聽寫

**指令怎麼下(範例)**
```
/voice tap
/voice off
```

**使用情境大綱**
切換語音聽寫,或以特定模式(hold/tap)啟用。需 Claude.ai 帳號。

**使用情境範例**
想用語音輸入並改成點按切換,輸入 /voice tap。

---

## /fast 快速模式

**指令怎麼下(範例)**
```
/fast on
/fast off
```

**使用情境大綱**
切換 fast mode 的開或關。

**使用情境範例**
想加快回應速度,輸入 /fast on。

---

## /model 切換模型

**指令怎麼下(範例)**
```
/model
/model opus
```

**使用情境大綱**
切換 AI 模型並存為新 session 預設;支援的模型可用左右鍵調 effort;無參數開挑選器,在某列按 s 只切本次 session。

**使用情境範例**
想換成 Opus 處理難題,輸入 /model opus,或 /model 開挑選器選。

---

## /effort 設定推理強度

**指令怎麼下(範例)**
```
/effort high
/effort ultracode
/effort auto
```

**使用情境大綱**
設定模型 effort level(low/medium/high/xhigh/max/ultracode);auto 回到模型預設;無參數開互動滑桿。

**使用情境範例**
這題很難想多花點推理,輸入 /effort high;想要 xhigh 加自動 workflow 編排就 /effort ultracode。

---

## /advisor 顧問工具

**指令怎麼下(範例)**
```
/advisor opus
/advisor off
```

**使用情境大綱**
啟用或關閉顧問工具,讓第二個模型在關鍵時刻提供建議。接受 opus、sonnet、fable(fable 需 v2.1.170 起)或完整 model ID;無參數則開挑選器。需 v2.1.98 起。

**使用情境範例**
處理棘手重構時想要一個副模型在關鍵步驟給意見,輸入 /advisor opus 開啟;想用 fable 就 /advisor fable;不確定要哪個直接 /advisor 開挑選器;不需要時 /advisor off 關掉。

---

## /sandbox 沙箱模式

**指令怎麼下(範例)**
```
/sandbox
```

**使用情境大綱**
切換 sandbox 模式,僅支援的平台可用。

**使用情境範例**
想在隔離環境執行指令,輸入 /sandbox 切換。

---

## /permissions 管理權限規則

**指令怎麼下(範例)**
```
/permissions
```

**使用情境大綱**
管理工具權限的 allow/ask/deny 規則,開互動對話檢視與增刪規則、管理工作目錄、檢視近期 auto 模式拒絕。別名 /allowed-tools。

**使用情境範例**
想設定哪些指令免詢問或封鎖,輸入 /permissions 開對話設定。

---

## /allowed-tools(/permissions 別名)

**指令怎麼下(範例)**
```
/allowed-tools
```

**使用情境大綱**
管理 allow/ask/deny 工具權限規則的互動視窗,/allowed-tools 是 /permissions 的別名。

**使用情境範例**
想檢視或新增工具權限規則卻記成舊名,輸入 /allowed-tools 一樣會開權限對話框。

---

## /fewer-permission-prompts 減少權限詢問 (Skill)

**指令怎麼下(範例)**
```
/fewer-permission-prompts
```

**使用情境大綱**
掃描你的 transcript 找常見的唯讀 Bash 與 MCP 工具呼叫,將優先 allowlist 加進專案 .claude/settings.json 以減少權限詢問。

**使用情境範例**
老是被同樣的唯讀指令跳權限確認,輸入 /fewer-permission-prompts 自動建立允許清單。

---

## /hooks 檢視 hook 設定

**指令怎麼下(範例)**
```
/hooks
```

**使用情境大綱**
檢視針對工具事件的 hook 設定。

**使用情境範例**
想確認目前設了哪些工具事件 hook,輸入 /hooks 查看。

---

## /memory 編輯記憶檔

**指令怎麼下(範例)**
```
/memory
```

**使用情境大綱**
編輯 CLAUDE.md 記憶檔、啟用或停用 auto-memory,並檢視 auto-memory 條目。

**使用情境範例**
想調整專案記憶或看自動記憶記了什麼,輸入 /memory。

---

## /remember 記住一則

**指令怎麼下(範例)**
```
/remember
例:/remember NEWDB06 是 10.10.20.6 的 SQL 2012
```

**使用情境大綱**
把一條事實或偏好快速寫入長期記憶。

**使用情境範例**
確認某伺服器連線方式後,/remember 記下,之後不用重講。

---

## /init 初始化 CLAUDE.md

**指令怎麼下(範例)**
```
/init
```

**使用情境大綱**
用 CLAUDE.md 指南初始化專案;設 CLAUDE_CODE_NEW_INIT=1 可走互動流程含 skills/hooks/個人記憶。

**使用情境範例**
第一次在某 repo 用 Claude,輸入 /init 產生起始 CLAUDE.md。

---

## /add-dir 新增工作目錄

**指令怎麼下(範例)**
```
/add-dir D:\git_project\another-repo
```

**使用情境大綱**
本次 session 想讓 Claude 存取目前專案以外的其他資料夾時用。要注意加入的目錄大多數 .claude/ 設定不會被探索;之後也可從該目錄用 --continue 或 --resume 回復這個 session。

**使用情境範例**
你在 A 專案開 Claude,但需要同時參考隔壁的共用程式庫,輸入 /add-dir 把那個資料夾加進來;若想之後從那個目錄續接,可用 --continue 或 --resume。

---

## /cd 移動工作目錄

**指令怎麼下(範例)**
```
/cd D:\git_project\other-repo
```

**使用情境大綱**
把 session 移到新的工作目錄,保留 prompt cache,新目錄的 CLAUDE.md 會以訊息附加。需 v2.1.169+。

**使用情境範例**
做到一半要切換到另一個 repo 繼續,輸入 /cd 換目錄而不必重開 session。

---

## /plan 進入計畫模式

**指令怎麼下(範例)**
```
/plan
/plan fix the auth bug
```

**使用情境大綱**
直接從提示列進入計畫模式;可帶描述進入後立即以該任務開始。

**使用情境範例**
要做大改動前想先讓它規劃,輸入 /plan fix the auth bug。

---

## /goal 設定目標

**指令怎麼下(範例)**
```
/goal all tests pass
/goal clear
```

**使用情境大綱**
設定一個目標,Claude 跨多輪持續工作直到條件達成;無參數顯示現有目標;clear/stop/off 等可提前移除。

**使用情境範例**
想讓它一直改到測試全綠為止,輸入 /goal all tests pass。

---

## /loop 重複執行 (Skill)

**指令怎麼下(範例)**
```
/loop 5m check if the deploy finished
```

**使用情境大綱**
在 session 開著時重複執行某 prompt;省略 interval 則自行調節節奏;省略 prompt 則跑維護檢查或 .claude/loop.md。別名 /proactive。

**使用情境範例**
想每 5 分鐘檢查部署有沒有完成,輸入 /loop 5m check if the deploy finished。

---

## /proactive(/loop 別名)

**指令怎麼下(範例)**
```
/proactive 5m 檢查部署是否完成
```

**使用情境大綱**
在 session 開著時反覆執行某 prompt 的 bundled skill,/proactive 是 /loop 的別名。

**使用情境範例**
想每 5 分鐘自動跑一次檢查,輸入 /proactive 5m ...,行為等同 /loop。

---

## /schedule 排程 routine

**指令怎麼下(範例)**
```
/schedule check the deploy every morning at 9am
```

**使用情境大綱**
建立、更新、列出或執行在 Anthropic 雲端基礎設施上運行的 routine,Claude 對話式帶你設定。別名 /routines。

**使用情境範例**
想每天早上自動跑某檢查,輸入 /schedule 描述需求設定排程。

---

## /routines(/schedule 別名)

**指令怎麼下(範例)**
```
/routines
```

**使用情境大綱**
建立、更新、列出或執行在雲端跑的排程 routine,/routines 是 /schedule 的別名。

**使用情境範例**
想設一個每天自動跑的雲端任務,輸入 /routines 由 Claude 對話式帶你設定。

---

## /run 啟動並驅動 App (Skill)

**指令怎麼下(範例)**
```
/run
```

**使用情境大綱**
啟動並驅動專案的 app,在實際運行的 app 上看到改動生效,而非只看測試。需 v2.1.145+。

**使用情境範例**
改完想看實際 app 跑起來的樣子而非只跑測試,輸入 /run。

---

## /run-skill-generator 產生啟動配方 (Skill)

**指令怎麼下(範例)**
```
/run-skill-generator
```

**使用情境大綱**
教 /run 與 /verify 如何從乾淨環境建置、啟動並驅動專案 app,寫成每專案的 skill。需 v2.1.145+。

**使用情境範例**
專案啟動需要資料庫與環境檔等多步驟,輸入 /run-skill-generator 一次,把配方記下來給 /run 與 /verify 用。

---

## /verify 驗證改動 (Skill)

**指令怎麼下(範例)**
```
/verify
```

**使用情境大綱**
透過建置、執行並觀察結果來確認程式碼改動有做到該做的,而非只靠測試或型別檢查。需 v2.1.145+。

**使用情境範例**
修完一個 bug 想實際跑 app 確認真的修好,輸入 /verify。

---

## /debug 除錯 (Skill)

**指令怎麼下(範例)**
```
/debug
/debug responses are truncated
```

**使用情境大綱**
為目前 session 開啟 debug log 並透過讀 debug log 排查問題,可描述問題聚焦分析。

**使用情境範例**
session 出現怪異行為想查原因,輸入 /debug 並描述症狀讓它從那一刻開始抓 log。

---

## /diff 互動式 diff 檢視

**指令怎麼下(範例)**
```
/diff
```

**使用情境大綱**
開啟互動式 diff 檢視器,顯示未提交變更與每一輪的 diff;方向鍵切換與瀏覽檔案。

**使用情境範例**
提交前想看看到底改了什麼,輸入 /diff 用方向鍵瀏覽。

---

## /code-review 程式碼審查 (Skill)

**指令怎麼下(範例)**
```
/code-review high --fix
/code-review ultra
```

**使用情境大綱**
審查目前 diff 找正確性 bug 與可簡化/重用/效率的清理點。--fix 套用修正到工作樹,--comment 貼成 PR inline 留言,ultra 跑雲端深度審查。

**使用情境範例**
準備提交前想先審 diff 並自動套用修正,輸入 /code-review high --fix。

---

## /simplify 清理式審查 (Skill)

**指令怎麼下(範例)**
```
/simplify
/simplify src/auth
```

**使用情境大綱**
審查改動的程式碼找清理機會並套用修正,四個審查代理平行跑(重用、簡化、效率、抽象層級)。v2.1.154 起不找正確性 bug。

**使用情境範例**
只想把程式碼清乾淨不找 bug,輸入 /simplify,要指定範圍就加路徑。

---

## /security-review 安全審查

**指令怎麼下(範例)**
```
/security-review
```

**使用情境大綱**
分析目前分支待處理變更的安全漏洞,審查 git diff 找注入、驗證、資料外洩等風險。

**使用情境範例**
提交前想做一次安全把關,輸入 /security-review。

---

## /review 審查 GitHub PR

**指令怎麼下(範例)**
```
/review 123
/review
```

**使用情境大綱**
以與 /code-review 相同引擎審查 GitHub PR(依編號);無參數列出開放 PR 供選。雲端審查見 /code-review ultra。

**使用情境範例**
想審查同事的 PR #123,輸入 /review 123。

---

## /ultrareview 雲端深度審查

**指令怎麼下(範例)**
```
/ultrareview 123
```

**使用情境大綱**
在雲端沙箱跑深度多代理程式碼審查;偏好寫法已改為 /code-review ultra,/ultrareview 仍為別名。Pro/Max 含 3 次免費。

**使用情境範例**
想對 PR 做最深入的多代理雲端審查,輸入 /code-review ultra(或舊別名 /ultrareview)。

---

## /pr-comments PR 留言(已於 v2.1.91 移除)

**指令怎麼下(範例)**
```
/pr-comments 123
```

**使用情境大綱**
v2.1.91 已移除,改請 Claude 直接看 PR 留言;舊版可抓取並顯示 GitHub PR 留言,需 gh CLI。

**使用情境範例**
舊版想看某 PR 的審查留言可用 /pr-comments;新版改直接請 Claude 查看 PR 留言。

---

## /autofix-pr 自動修 PR

**指令怎麼下(範例)**
```
/autofix-pr
/autofix-pr only fix lint and type errors
```

**使用情境大綱**
在雲端開一個 session 監看目前分支的 PR,CI 失敗或有審查留言時自動推修正。需要 gh CLI。

**使用情境範例**
PR 開好後想讓它自己盯 CI,CI 紅了就修,輸入 /autofix-pr;只想修 lint 跟型別錯就加指示。

---

## /batch 大規模平行改動 (Skill)

**指令怎麼下(範例)**
```
/batch migrate src/ from Solid to React
```

**使用情境大綱**
把跨整個程式庫的大規模改動拆成 5 到 30 個獨立單元,核可後每個單元各開一個背景子代理在獨立 git worktree 實作並開 PR。需要 git repo。

**使用情境範例**
要把整個 src 從一個框架遷移到另一個,輸入 /batch migrate src/ from Solid to React 讓它拆解平行執行。

---

## /ultraplan 雲端規劃

**指令怎麼下(範例)**
```
/ultraplan add OAuth login to the app
```

**使用情境大綱**
在 ultraplan session 草擬計畫,於瀏覽器審閱後遠端執行或送回終端機。

**使用情境範例**
想要一份在雲端草擬、可在瀏覽器審的深度計畫,輸入 /ultraplan 加上需求。

---

## /workflows 工作流程進度

**指令怎麼下(範例)**
```
/workflows
```

**使用情境大綱**
開啟 workflow 進度檢視,可觀看、暫停、回復或儲存執行中與已完成的 workflow。

**使用情境範例**
跑了 /batch 或 ultracode 想看背景 workflow 進度,輸入 /workflows。

---

## /agents 管理子代理

**指令怎麼下(範例)**
```
/agents
```

**使用情境大綱**
管理 subagent(子代理)設定,設定可委派側任務的代理。

**使用情境範例**
想建立一個專門做程式碼探索的 Explore 子代理,輸入 /agents 開管理介面設定。

---

## /skills 列出 skills

**指令怎麼下(範例)**
```
/skills
```

**使用情境大綱**
列出可用 skills;按 t 依 token 數排序;按 Space 隱藏某 skill,再按 Enter 儲存。

**使用情境範例**
想看有哪些 skill 或隱藏不常用的,輸入 /skills 管理。

---

## /reload-skills 重掃 skills

**指令怎麼下(範例)**
```
/reload-skills
```

**使用情境大綱**
重新掃描 skill 與 command 目錄,讓 session 進行中於磁碟新增或變更的 skill 不重啟即可用。v2.1.152 新增。

**使用情境範例**
剛在 .claude/skills 加了新 skill 想立即用,輸入 /reload-skills。

---

## /plugin 管理外掛

**指令怎麼下(範例)**
```
/plugin
/plugin install skill-creator@claude-plugins-official
```

**使用情境大綱**
管理 Claude Code plugins;無參數開選單,或傳 list/install/enable/disable 等子指令直接動作。

**使用情境範例**
想安裝官方 marketplace 的某外掛,輸入 /plugin install 名稱@來源。

---

## /reload-plugins 重載外掛

**指令怎麼下(範例)**
```
/reload-plugins
/reload-plugins --force
```

**使用情境大綱**
重載所有啟用的 plugins 以套用待處理變更而不重啟;若會改動 MCP 工具並使 prompt cache 失效則需 --force。

**使用情境範例**
改了外掛的 hooks 或 mcp 設定想生效,輸入 /reload-plugins。

---

## /mcp 管理 MCP 伺服器

**指令怎麼下(範例)**
```
/mcp
/mcp reconnect myserver
/mcp disable all
```

**使用情境大綱**
管理 MCP 伺服器連線與 OAuth 驗證;reconnect 重連單一伺服器,enable/disable 帶伺服器名或 all 改連線狀態。

**使用情境範例**
某個 MCP server 斷了想重連,輸入 /mcp reconnect myserver。

---

## /ide 管理 IDE 整合

**指令怎麼下(範例)**
```
/ide
```

**使用情境大綱**
管理 IDE 整合並顯示狀態。

**使用情境範例**
想連動 VS Code 或查 IDE 整合狀態,輸入 /ide。

---

## /chrome 設定 Chrome 整合

**指令怎麼下(範例)**
```
/chrome
```

**使用情境大綱**
設定 Claude in Chrome 的相關設定。

**使用情境範例**
想用瀏覽器整合功能,輸入 /chrome 開啟設定。

---

## /install-github-app 安裝 GitHub App

**指令怎麼下(範例)**
```
/install-github-app
```

**使用情境大綱**
為 repo 安裝 Claude GitHub App,可選設定 GitHub Actions workflow 與 secrets。

**使用情境範例**
想讓 Claude 在 GitHub 上運作,輸入 /install-github-app 走設定流程。

---

## /install-slack-app 安裝 Slack App

**指令怎麼下(範例)**
```
/install-slack-app
```

**使用情境大綱**
安裝 Claude Slack app,開瀏覽器完成 OAuth 流程。

**使用情境範例**
想在 Slack 用 Claude,輸入 /install-slack-app 完成授權。

---

## /web-setup 連 GitHub 給 web

**指令怎麼下(範例)**
```
/web-setup
```

**使用情境大綱**
用本機 gh CLI 憑證把 GitHub 帳號連到 Claude Code on the web。/schedule 若偵測 GitHub 未連會自動提示。

**使用情境範例**
要用網頁版 Claude Code 但還沒連 GitHub,輸入 /web-setup。

---

## /remote-control 遠端控制

**指令怎麼下(範例)**
```
/remote-control
```

**使用情境大綱**
讓本次 session 可從 claude.ai 進行遠端控制。別名 /rc。

**使用情境範例**
想從另一台裝置繼續操作這個本機 session,輸入 /remote-control。

---

## /rc(/remote-control 別名)

**指令怎麼下(範例)**
```
/rc
```

**使用情境大綱**
讓目前本機 session 開放給 claude.ai 遠端控制,/rc 是 /remote-control 的別名。

**使用情境範例**
想從另一台裝置接管這個本機 session,先輸入 /rc 開啟遠端控制。

---

## /teleport 拉回 web session

**指令怎麼下(範例)**
```
/teleport
```

**使用情境大綱**
把 Claude Code on the web 的 session 拉進這個終端機,開挑選器後抓分支與對話。也可用 /tp。需 claude.ai 訂閱。

**使用情境範例**
在網頁版開了個 session 想拉到本機終端機繼續,輸入 /teleport。

---

## /tp(/teleport 別名)

**指令怎麼下(範例)**
```
/tp
```

**使用情境大綱**
把 Claude Code on the web 的 session 拉進本機終端機,/tp 是 /teleport 的別名(需訂閱)。

**使用情境範例**
在網頁版開了個 session 想搬回終端機繼續,輸入 /tp 開選擇器抓回分支與對話。

---

## /remote-env 選雲端環境

**指令怎麼下(範例)**
```
/remote-env
```

**使用情境大綱**
選擇雲端代理的預設環境。

**使用情境範例**
要設定雲端 agent 跑在哪個環境,輸入 /remote-env。

---

## /desktop 接續到桌面 App

**指令怎麼下(範例)**
```
/desktop
```

**使用情境大綱**
在 Claude Code 桌面 App 繼續目前 session。需 macOS 或 Windows 且有訂閱。別名 /app。

**使用情境範例**
想從終端機換到桌面 App 繼續同一對話,輸入 /desktop。

---

## /app(/desktop 別名)

**指令怎麼下(範例)**
```
/app
```

**使用情境大綱**
把目前 session 接續到 Claude Code Desktop 桌面 App,/app 是 /desktop 的別名(需 macOS/Windows + 訂閱)。

**使用情境範例**
在終端機開了一半想換到桌面 App 繼續同一個對話,輸入 /app 即可接手。

---

## /mobile 行動 App QR Code

**指令怎麼下(範例)**
```
/mobile
```

**使用情境大綱**
顯示下載 Claude 行動 App 的 QR code。別名 /ios、/android。

**使用情境範例**
想在手機裝 Claude App,輸入 /mobile 掃 QR code。

---

## /ios(/mobile 別名)

**指令怎麼下(範例)**
```
/ios
```

**使用情境大綱**
顯示下載 Claude 行動 App 的 QR code,/ios 與 /android 都是 /mobile 的別名。

**使用情境範例**
想在 iPhone 裝 App,輸入 /ios 直接跳出 QR code 掃描。

---

## /android(/mobile 別名)

**指令怎麼下(範例)**
```
/android
```

**使用情境大綱**
顯示下載 Claude 行動 App 的 QR code,/android 是 /mobile 的別名。

**使用情境範例**
想在 Android 手機裝 App,輸入 /android 跳出 QR code。

---

## /setup-bedrock 設定 Bedrock

**指令怎麼下(範例)**
```
/setup-bedrock
```

**使用情境大綱**
透過互動精靈設定 Amazon Bedrock 驗證、區域與模型 pin;僅在 CLAUDE_CODE_USE_BEDROCK=1 時可見。

**使用情境範例**
要走 Amazon Bedrock,設好環境變數後輸入 /setup-bedrock 設定。

---

## /setup-vertex 設定 Vertex AI

**指令怎麼下(範例)**
```
/setup-vertex
```

**使用情境大綱**
透過互動精靈設定 Google Vertex AI 驗證、專案、區域與模型 pin;僅在 CLAUDE_CODE_USE_VERTEX=1 時可見。

**使用情境範例**
要走 Google Vertex AI,設好環境變數後輸入 /setup-vertex 設定。

---

## /status 狀態介面

**指令怎麼下(範例)**
```
/status
```

**使用情境大綱**
開設定介面的 Status 分頁,顯示版本、模型、帳號與連線狀態;回應中也能用。

**使用情境範例**
想確認目前版本、登入帳號與連線狀態,輸入 /status。

---

## /context 視覺化脈絡用量

**指令怎麼下(範例)**
```
/context
/context all
```

**使用情境大綱**
以彩色網格視覺化目前脈絡使用情況,顯示優化建議與容量警告;all 展開逐項明細。

**使用情境範例**
覺得脈絡被吃很兇想看是什麼佔用,輸入 /context 看網格與建議。

---

## /usage 用量與費用

**指令怎麼下(範例)**
```
/usage
```

**使用情境大綱**
顯示 session 費用、方案用量上限與活動統計;部分方案含依 skill/subagent/plugin/MCP 的用量明細。/cost 與 /stats 為別名。

**使用情境範例**
想看用量是否快到上限,輸入 /usage。

---

## /cost 用量(/usage 別名)

**指令怎麼下(範例)**
```
/cost
```

**使用情境大綱**
/usage 的別名,顯示 session 花費、方案用量上限與活動統計。

**使用情境範例**
想快速看這次 session 花了多少,輸入 /cost。

---

## /stats 統計(/usage 別名)

**指令怎麼下(範例)**
```
/stats
```

**使用情境大綱**
/usage 的別名,開在 Stats 分頁。

**使用情境範例**
想直接看使用統計,輸入 /stats。

---

## /insights 使用洞察報告

**指令怎麼下(範例)**
```
/insights
```

**使用情境大綱**
產生分析你 Claude Code session 的報告,含專案領域、互動模式與摩擦點。

**使用情境範例**
想回顧自己怎麼用 Claude、哪裡常卡,輸入 /insights。

---

## /doctor 診斷安裝與設定

**指令怎麼下(範例)**
```
/doctor
```

**使用情境大綱**
診斷並驗證 Claude Code 安裝與設定,以狀態圖示呈現結果;按 f 讓 Claude 修復回報的問題。

**使用情境範例**
安裝後覺得哪裡怪或 skill 沒出現,輸入 /doctor 檢查,必要時按 f 自動修。

---

## /heapdump JS 堆快照

**指令怎麼下(範例)**
```
/heapdump
```

**使用情境大綱**
把 JavaScript heap 快照與記憶體明細寫到 ~/Desktop(Linux 無 Desktop 則家目錄),診斷高記憶體用量。

**使用情境範例**
Claude Code 吃記憶體很兇想診斷,輸入 /heapdump 產出快照。

---

## /login 登入

**指令怎麼下(範例)**
```
/login
```

**使用情境大綱**
登入你的 Anthropic 帳號。

**使用情境範例**
尚未登入或要換帳號,輸入 /login。

---

## /logout 登出

**指令怎麼下(範例)**
```
/logout
```

**使用情境大綱**
從你的 Anthropic 帳號登出。

**使用情境範例**
要切換帳號或在共用機器上登出,輸入 /logout。

---

## /upgrade 升級方案

**指令怎麼下(範例)**
```
/upgrade
```

**使用情境大綱**
開啟升級頁面以切換到更高方案層級。

**使用情境範例**
想升到更高方案,輸入 /upgrade。

---

## /usage-credits 設定用量額度

**指令怎麼下(範例)**
```
/usage-credits
```

**使用情境大綱**
設定 usage credits,讓你達到上限時還能繼續工作。前稱 /extra-usage。

**使用情境範例**
擔心達到上限會中斷,輸入 /usage-credits 先設好額度。

---

## 額外用量設定(舊指令)/extra-usage

**指令怎麼下(範例)**
```
/extra-usage
```

**使用情境大綱**
官方文件中 /usage-credits 的前身舊名稱。撞到用量上限想繼續工作時,設定額外付費用量額度。新版已更名為 /usage-credits。

**使用情境範例**
在較舊版本的 Claude Code 跑到當期用量上限,輸入 /extra-usage 開啟額外用量(credits)設定畫面,啟用後即可超過原本額度繼續使用;新版請改用 /usage-credits。

---

## /privacy-settings 隱私設定

**指令怎麼下(範例)**
```
/privacy-settings
```

**使用情境大綱**
檢視與更新隱私設定;僅 Pro 與 Max 方案訂閱者可用。

**使用情境範例**
想調整資料相關隱私選項,輸入 /privacy-settings。

---

## /feedback 回報意見

**指令怎麼下(範例)**
```
/feedback
/feedback the diff viewer crashed
```

**使用情境大綱**
提交意見、回報 bug 或分享對話,會附上 session 脈絡。別名 /bug、/share。

**使用情境範例**
遇到 bug 想連同 session 脈絡回報,輸入 /feedback 加上描述。

---

## /bug 回報問題

**指令怎麼下(範例)**
```
/bug
```

**使用情境大綱**
回報 Claude Code 的 bug 給 Anthropic(附帶診斷資訊)。

**使用情境範例**
遇到 pipeline 卡 pipe-EOF 死結這類疑似工具 bug,/bug 回報。

---

## /share(/feedback 別名)

**指令怎麼下(範例)**
```
/share
```

**使用情境大綱**
送出回饋、回報 bug 或分享對話,/share 與 /bug 都是 /feedback 的別名。

**使用情境範例**
想把這段對話分享出去或回報問題,輸入 /share 會帶上 session context 一起送出。

---

## /team-onboarding 團隊上手指南

**指令怎麼下(範例)**
```
/team-onboarding
```

**使用情境大綱**
從你過去 30 天的使用歷史產生團隊上手指南(分析 session、指令、MCP 使用),產出 markdown 指南;部分方案還回傳分享連結。

**使用情境範例**
想讓新同事快速上手你的 Claude Code 設定,輸入 /team-onboarding 產生指南。

---

## /deep-research 深度研究 (Workflow)

**指令怎麼下(範例)**
```
/deep-research best practices for MSSQL AlwaysOn failover tuning
```

**使用情境大綱**
針對一個問題扇出多筆網路搜尋、抓取並交叉查核來源,綜整成有引用的報告。

**使用情境範例**
要做一份多來源、查核過的研究報告,輸入 /deep-research 加上你的問題。

---

## /claude-api 載入 API 參考 (Skill)

**指令怎麼下(範例)**
```
/claude-api
/claude-api migrate
/claude-api managed-agents-onboard
```

**使用情境大綱**
載入你專案語言的 Claude API 參考(tool use、streaming、batches 等);也會在程式碼 import anthropic 時自動觸發。migrate 可升級既有 API 程式碼到新模型;managed-agents-onboard 則開一段互動式導引,從零建立一個 Managed Agent。

**使用情境範例**
要把舊的 Claude API 程式碼升到新模型,輸入 /claude-api migrate,它會問要掃哪些檔、改成哪個模型;想從零建立 Managed Agent 就輸入 /claude-api managed-agents-onboard 走互動式流程。

---

## /btw 側邊提問

**指令怎麼下(範例)**
```
/btw what was the name of that config file again?
```

**使用情境大綱**
問一個不會加進對話歷史的快速側問,答案以可關閉的覆蓋層呈現。

**使用情境範例**
Claude 正在跑長任務,你只想快速確認剛才讀過的設定檔名,輸入 /btw 問,不打斷主線也不污染脈絡。

---

## /radio lo-fi 電台

**指令怎麼下(範例)**
```
/radio
```

**使用情境大綱**
在瀏覽器開啟 Claude FM lo-fi 電台;無瀏覽器時印出串流 URL。Bedrock/Vertex/Foundry 不可用。

**使用情境範例**
想邊寫程式邊放背景音樂,輸入 /radio。

---

## /stickers 訂購貼紙

**指令怎麼下(範例)**
```
/stickers
```

**使用情境大綱**
訂購 Claude Code 貼紙。

**使用情境範例**
想要實體貼紙,輸入 /stickers 下單。

---

## /passes 分享免費週

**指令怎麼下(範例)**
```
/passes
```

**使用情境大綱**
與朋友分享一週免費 Claude Code;僅在帳號符合資格時可見。

**使用情境範例**
想送朋友一週試用,輸入 /passes(若有資格)。

---

## /vim Vim 模式(已於 v2.1.92 移除)

**指令怎麼下(範例)**
```
/config
```

**使用情境大綱**
v2.1.92 已移除;要在 Vim 與 Normal 編輯模式間切換,改用 /config 的 Editor mode。

**使用情境範例**
想用 Vim 風格編輯提示,改開 /config 到 Editor mode 啟用。

---

## 自訂斜線指令(Skill / .claude/commands)

**指令怎麼下(範例)**
```
在 ~/.claude/skills/summarize-changes/SKILL.md 放好後,輸入 /summarize-changes
```

**使用情境大綱**
在 .claude/skills/<名稱>/SKILL.md 或 .claude/commands/<名稱>.md 建立檔案即產生同名 /指令;目錄名(或檔名)即指令名,支援 $ARGUMENTS 傳參與 frontmatter 控制。

**使用情境範例**
常重複貼同一段檢查清單,就建一個 skill 寫進 SKILL.md,之後輸入 /你的指令名 即可叫用,還能帶參數如 /fix-issue 123。

---

## MCP prompt 指令 /mcp__<server>__<prompt>

**指令怎麼下(範例)**
```
/mcp__notion__notion-search 關鍵字
```

**使用情境大綱**
連線的 MCP 伺服器可暴露 prompt 成為指令,格式為 /mcp__<server>__<prompt>,從已連伺服器動態探索。

**使用情境範例**
某 MCP server 提供一個 prompt,連上後就能用 /mcp__server名__prompt名 加參數叫用。
