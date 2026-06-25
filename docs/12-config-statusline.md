# 設定 / 狀態列 / 輸出風格 / 快捷鍵

## settings.json 設定檔(使用者 / 專案 / 本地)

**指令怎麼下(範例)**
```
# 使用者層級(全域,套用所有專案)
%USERPROFILE%\.claude\settings.json

# 專案層級(會 commit 進 git,團隊共用)
.claude\settings.json

# 本地層級(被 gitignore,只給自己)
.claude\settings.local.json

# 內容範例
{
  "$schema": "https://json.schemastore.org/claude-code-settings.json",
  "model": "opus",
  "outputStyle": "Explanatory",
  "editorMode": "vim",
  "permissions": {
    "allow": ["Bash(npm run test *)"],
    "deny": ["Read(./.env)"]
  },
  "env": {
    "CLAUDE_CODE_USE_POWERSHELL_TOOL": "1"
  }
}
```

**使用情境大綱**
Claude Code 行為的總開關設定檔,分三層優先序(本地 > 專案 > 使用者),控制 model、權限、env、hooks、輸出風格等所有設定。

**使用情境範例**
你在 MSSQL 維運專案想讓團隊共用一組安全規則:把常用的唯讀查詢指令放進專案 .claude\settings.json 的 permissions.allow,把會改 production DB 的危險指令放進 deny,commit 後同事 clone 下來自動套用;而你個人偏好的 vim 編輯模式則寫在 %USERPROFILE%\.claude\settings.json,不影響別人。

---

## /config 互動式設定面板

**指令怎麼下(範例)**
```
# 在 Claude Code 對話中輸入,開啟設定選單
/config

# v2.1.181+ 可在 session 內不開選單直接設單一項(key=value 也可用於 -p 非互動模式)
/config verbose=true
/config model="haiku"
/config autoUpdatesChannel="stable"
```

**使用情境大綱**
用互動式選單調整常用設定(主題、模型、輸出風格、編輯模式、思考模式等),不必手動編 JSON;設定即時生效並寫回對應 settings 檔。

**使用情境範例**
你第一次裝好 Claude Code,不想記 JSON 鍵名,直接在對話打 /config,用方向鍵把 Theme 改成深色、Editor mode 切成 vim、Output style 選 Explanatory,選完即存,省去手改 settings.json 的麻煩。

---

## theme 主題設定

**指令怎麼下(範例)**
```
# 透過 /config 選單切換(推薦)
/config
# → 選 Theme,挑 dark / light / 高對比等

# 主題選擇器內可切換語法高亮(ThemePicker context)
# 預設 Ctrl+T 切換 syntax highlighting
```

**使用情境大綱**
切換 Claude Code 介面配色主題(深色 / 淺色 / 高對比),透過 /config 的 Theme 選項調整,適配不同終端機背景與無障礙需求。

**使用情境範例**
你在白天用淺色終端機、晚上切深色,進 Claude Code 後打 /config 選 Theme 換成 Dark mode,讓 diff 與程式碼配色在暗背景下更好讀;在主題選擇器裡按 Ctrl+T 還能關掉語法高亮做純文字比對。

---

## model 模型設定與 /model 切換

**指令怎麼下(範例)**
```
# 啟動時指定
claude --model opus

# 對話中即時切換(Enter 存為預設,s 只套用本次 session)
/model sonnet
/model opus[1m]            # 1M context 版本
/model opusplan           # plan 用 opus、執行切 sonnet
/model                    # 不帶參數開選擇器

# 永久寫進 settings.json
{ "model": "opus" }

# 環境變數(只影響該 session)
$env:ANTHROPIC_MODEL = "sonnet"; claude
```

**使用情境大綱**
選擇要用的模型(opus / sonnet / haiku / fable 等別名或完整型號),可在啟動旗標、/model 指令、env 變數、settings.json 四個層級設定。

**使用情境範例**
你要查一個棘手的 SQL Server hang 死根因,先用 /model opus 切到推理力強的模型做調查;確認方向後改用 /model sonnet 快速產出修正腳本,省 token;若要塞整份大型 trace log 進 context,就用 /model opus[1m] 開 1M 視窗。

---

## /effort 推理力道等級

**指令怎麼下(範例)**
```
# 開互動式滑桿
/effort

# 直接設定等級
/effort low
/effort high
/effort max          # 只套用本次 session
/effort auto         # 回到模型預設

# 啟動旗標
claude --effort high

# 環境變數(優先序最高)
$env:CLAUDE_CODE_EFFORT_LEVEL = "high"; claude

# settings.json 的 effortLevel(max 為 session-only 不接受;ultracode 非獨立等級,回報為 xhigh)
{ "effortLevel": "high" }
```

**使用情境大綱**
調整模型每步思考的深度(low / medium / high / xhigh / max),低等級快又省、高等級推理更深;可用 /effort、旗標、env 或 settings 設定。

**使用情境範例**
跑批次重複性高的小修改時你 /effort low 求快又省 token;遇到需要深挖的架構決策或疑難雜症,當下 /effort max 讓模型在這個 session 火力全開做最深推理,做完再 /effort auto 切回預設。

---

## outputStyle 輸出風格

**指令怎麼下(範例)**
```
# 用 /config 選單切換(較新版本已移除獨立的 /output-style 指令,統一進 /config)
/config
# → 選 Output style → 從選單列出的內建與自訂風格中挑一個
# (內建風格實際清單以你的 /config 選單為準;官方文件明確記載 Explanatory)

# 或直接寫設定檔
{ "outputStyle": "Explanatory" }

# 切換後需 /clear 或開新 session 才生效
```

**使用情境大綱**
改變 Claude 回應的角色、語氣與格式(改的是系統提示,不是知識)。官方文件明確記載內建的 Explanatory 風格,另可加上自己寫的自訂風格;實際可選清單以 /config 選單為準。

**使用情境範例**
你想邊改 code 邊搞懂為什麼這樣寫,進 /config 把 Output style 選成 Explanatory,之後每次改動 Claude 都附帶教學式的 Insights 說明設計取捨;打完 /clear 讓新風格生效。

---

## 自訂 output style(Markdown 檔)

**指令怎麼下(範例)**
```
# 建檔位置(三選一)
%USERPROFILE%\.claude\output-styles\diagrams-first.md   # 使用者
.claude\output-styles\diagrams-first.md                   # 專案

# 檔案內容(frontmatter + 指示)
---
name: Diagrams first
description: Lead every explanation with a diagram
keep-coding-instructions: true
---

When explaining code or data flow, start with a Mermaid diagram, then prose.

# 建好後用 /config 選它,/clear 生效
```

**使用情境大綱**
自己寫一個 Markdown 風格檔加進系統提示,frontmatter 可設 name、description、keep-coding-instructions 決定是否保留內建工程指示。

**使用情境範例**
你常要跟同事解釋資料流,每次都得重複要求先畫圖。乾脆在 .claude\output-styles\ 建一個 diagrams-first.md,設 keep-coding-instructions: true,讓 Claude 每次解說都先給 Mermaid 流程圖再講解,還能 commit 進專案給全組共用。

---

## statusLine 自訂狀態列

**指令怎麼下(範例)**
```
# 用 /statusline 自然語言請 Claude 幫你產生腳本
/statusline show model name and context percentage with a progress bar

# 或手動在 settings.json 設定
{
  "statusLine": {
    "type": "command",
    "command": "powershell -NoProfile -File C:/Users/username/.claude/statusline.ps1",
    "padding": 2,
    "refreshInterval": 5
  }
}
```

**使用情境大綱**
在介面底部加一條自訂狀態列,執行你指定的腳本顯示模型、context 用量、成本、git 狀態等;腳本從 stdin 收 JSON、印到 stdout。

**使用情境範例**
你跑長 session 怕 context 爆掉,打 /statusline show model name and context percentage with a progress bar,Claude 自動產生腳本並寫進 settings.json,之後底部一直顯示 [Opus] 進度條 45%,一眼掌握剩多少 context。

---

## statusLine PowerShell 腳本(Windows)

**指令怎麼下(範例)**
```
# settings.json 指向 ps1
{
  "statusLine": {
    "type": "command",
    "command": "powershell -NoProfile -File C:/Users/username/.claude/statusline.ps1"
  }
}

# statusline.ps1 內容
$input_json = $input | Out-String | ConvertFrom-Json
$cwd = $input_json.cwd
$model = $input_json.model.display_name
$used = $input_json.context_window.used_percentage
$dirname = Split-Path $cwd -Leaf
if ($used) { Write-Host "$dirname [$model] ctx: $used%" }
else { Write-Host "$dirname [$model]" }
```

**使用情境大綱**
在 Windows 用 PowerShell 腳本當狀態列;路徑要用正斜線(Git Bash 會吃掉反斜線),腳本讀 stdin 的 JSON 解析後 Write-Host 輸出。

**使用情境範例**
你是 Windows 11 + PowerShell 環境,寫一支 statusline.ps1 讀 JSON 顯示「目錄名 [模型] ctx: 百分比」,在 settings.json 用 powershell -NoProfile -File 並把路徑寫成 C:/Users/.../statusline.ps1(正斜線),避免反斜線被當跳脫字元導致狀態列沒出現。

---

## statusLine stdin JSON 可用欄位

**指令怎麼下(範例)**
```
# 你的 statusLine 腳本從 stdin 收到一個 JSON,常用欄位:
#
# model.id / model.display_name          模型代號與顯示名
# cwd / workspace.current_dir            目前工作目錄(同值,後者較推薦)
# workspace.project_dir                  啟動 Claude Code 的目錄
# workspace.added_dirs                   /add-dir 加進來的額外目錄(陣列)
# workspace.git_worktree                 位於 linked worktree 時的名稱
# workspace.repo.host/owner/name         由 origin remote 解析出的 repo 身分
# context_window.used_percentage         已用 context 百分比(已預先算好)
# context_window.remaining_percentage    剩餘 context 百分比
# context_window.context_window_size     context 上限(預設 200000,1M 模型為 1000000)
# context_window.total_input_tokens      目前 context 內 input/output token
# context_window.current_usage.*         input/output/cache 細項(首次 API 前為 null)
# exceeds_200k_tokens                    最近一次回應 token 是否超過固定 200k 門檻
# cost.total_cost_usd                    本 session 估算成本(USD,client 端估算)
# cost.total_duration_ms                 session 起算的牆鐘時間(毫秒)
# cost.total_api_duration_ms             等待 API 回應的累計時間(毫秒)
# cost.total_lines_added/removed         本 session 增刪行數
# rate_limits.five_hour.used_percentage  5 小時配額已用 %(僅 Pro/Max 訂閱、首次回應後)
# rate_limits.seven_day.used_percentage  7 天配額已用 %
# rate_limits.*.resets_at                配額視窗重置的 Unix epoch 秒
# pr.number / pr.url                     目前分支的開啟中 PR 編號與網址
# pr.review_state                        PR 審查狀態(approved/pending/changes_requested/draft)
# effort.level                          目前推理力道(low/medium/high/xhigh/max)
# vim.mode                              vim 模式(NORMAL/INSERT/VISUAL/VISUAL LINE)
# thinking.enabled                      是否開啟 extended thinking
# worktree.name/path/branch             --worktree session 的 worktree 資訊
# worktree.original_cwd/original_branch  進 worktree 前的目錄與分支
# session_id / session_name             session 識別碼;自訂名稱(--name 或 /rename)
# output_style.name                     目前輸出風格名稱
# version                               Claude Code 版本
# transcript_path                       對話 transcript 檔路徑
# agent.name                            --agent 旗標或 agent 設定時的 agent 名稱
#
# 注意:多數欄位「可能不存在」或「為 null」(例如 rate_limits 僅訂閱用戶才有、
#       effort 僅該模型支援時才有),腳本要用 // 0 / // empty 之類做 fallback。
```

**使用情境大綱**
statusLine 腳本能讀到的不只是模型與目錄:還有 context 用量、成本、git/repo 身分、訂閱配額(5h/7d)、目前 PR 與審查狀態、推理力道、vim 模式、worktree、session 名稱與輸出風格等。善用這些欄位可拼出資訊密度很高的狀態列。

**使用情境範例**
你想在維運機長 session 同時盯三件事:context 快爆、Max 訂閱的 5 小時配額、以及目前分支的 PR 是否被 requested changes。你的 PowerShell 腳本就讀 context_window.used_percentage、rate_limits.five_hour.used_percentage、pr.review_state 三個欄位,排成一行顯示,讓你不必切視窗就掌握全局;欄位不存在時用 if 判斷略過,避免印出空值。

---

## statusLine 需 workspace trust 才會跑(狀態列不出現排查)

**指令怎麼下(範例)**
```
# statusLine 本質是「執行一條 shell 命令」,跟 hooks 同等級,
# 因此需要你對該目錄接受 workspace trust 對話框才會執行。

# 若尚未信任:狀態列不會出現,改顯示這則提示:
#   statusline skipped · restart to fix
# → 重啟 Claude Code 並在信任提示出現時接受即可。

# 另一個最常見原因:settings.json 設了 disableAllHooks
{
  "disableAllHooks": true     # 這會「連帶」停用狀態列!
}
# → 拿掉這個鍵,或設成 false,狀態列才會回來。

# 其他排查:
#   - 腳本要有執行權限、要印到 stdout(不是 stderr)
#   - 用 claude --debug 看第一次狀態列執行的 exit code 與 stderr
```

**使用情境大綱**
狀態列「沒出現」最常見的兩個原因:一是這個目錄沒通過 workspace trust(會看到 statusline skipped · restart to fix),二是 settings 裡開了 disableAllHooks=true 把所有 hook 連狀態列一起關掉。先排除這兩項再去查腳本本身。

**使用情境範例**
你在新 clone 的專案設好 statusLine 卻一直只看到「statusline skipped · restart to fix」,以為腳本壞了。其實是還沒接受這個資料夾的信任提示:重啟 Claude Code、在信任對話框選信任後狀態列就出現了。另一台機器則是之前為了排查 hook 設了 disableAllHooks=true 忘了關,把它改回 false 狀態列就回來。

---

## statusLine inline 命令與 refreshInterval / padding / hideVimModeIndicator

**指令怎麼下(範例)**
```
# command 可直接放一行 inline 命令,不必另外寫腳本檔。
# 例如用 jq 一行印出「[模型] 百分比% context」:
{
  "statusLine": {
    "type": "command",
    "command": "jq -r '\"[\\(.model.display_name)] \\(.context_window.used_percentage // 0)% context\"'"
  }
}

# 三個可選欄位:
{
  "statusLine": {
    "type": "command",
    "command": "~/.claude/statusline.ps1",
    "padding": 2,               # 額外水平縮排「字元數」,預設 0(相對縮排,非絕對邊距)
    "refreshInterval": 5,       # 每 N 秒重跑一次(最小 1),適合時鐘/背景子代理改了 git 狀態
    "hideVimModeIndicator": true # 你的腳本自己畫了 vim.mode,就隱藏內建 -- INSERT -- 避免重複
  }
}

# 輸出能力:
#   - 多行:每個 echo / Write-Host 印一行,就是狀態列的一列
#   - 顏色:用 ANSI escape(如 `\033[32m` 綠、`\033[0m` 還原),終端要支援
#   - 連結:用 OSC 8 escape 讓文字可點(iTerm2/Kitty/WezTerm 等支援的終端)
```

**使用情境大綱**
簡單需求不必寫腳本檔,直接把 jq 一行塞進 command 即可。另有三個微調欄位:padding 控制縮排字元數、refreshInterval(最小 1 秒)讓狀態列定時重跑(顯示時鐘或背景子代理改動時很有用)、hideVimModeIndicator 在你自繪 vim 模式時關掉內建指示器。輸出可多行、可帶 ANSI 顏色與 OSC8 可點連結。

**使用情境範例**
你只想顯示模型名與 context 百分比,懶得維護 .ps1,就把 jq 一行直接寫進 command。後來想讓背景子代理在主 session 閒置時也能更新 git 狀態,加上 refreshInterval: 5 定時重跑;又因為改用 vim 模式且腳本自己印了 NORMAL/INSERT,設 hideVimModeIndicator: true 避免畫面同時出現兩個模式字樣;最後用 padding: 2 讓整列往內縮一點對齊其他資訊。

---

## subagentStatusLine 子代理狀態列

**指令怎麼下(範例)**
```
{
  "subagentStatusLine": {
    "type": "command",
    "command": "~/.claude/subagent-statusline.sh"
  }
}

# 輸入:每個 refresh tick 把所有可見子代理列彙整成「單一」JSON 物件丟到 stdin。
# 內容 = 共用的 hook 欄位(base hook fields)
#       + columns(該列可用寬度)
#       + tasks 陣列
# tasks 陣列裡每個 task 物件含欄位:
#   id、name、type、status、description、label、
#   startTime、tokenCount、tokenSamples、cwd
#
# 輸出:每要覆寫一列就印一行 JSON,格式 {"id":"<task id>","content":"<row body>"}
#   content 會原樣呈現,支援 ANSI 顏色與 OSC 8 連結
#   省略某 task 的 id  → 該列維持預設呈現
#   content 給空字串   → 隱藏該列
```

**使用情境大綱**
自訂 agent 面板裡每個子代理那一列的呈現格式,取代預設的 name·description·token 數。輸入是一個含 tasks 陣列的 JSON(另含共用 hook 欄位與 columns 寬度),你逐列印 JSON 覆寫;省略 id 保留該列預設,content 給空字串則隱藏該列。與 statusLine 相同的 workspace trust 與 disableAllHooks 限制在此同樣適用。

**使用情境範例**
你常派多個背景子代理平行跑,預設那列資訊不夠用。你設定 subagentStatusLine 指向一支腳本,把每個子代理列改成顯示自訂的進度標籤與耗時,讓你在主 session 一眼看出哪個子代理還在跑、哪個快結束。

---

## editorMode / vim 編輯模式

**指令怎麼下(範例)**
```
# settings.json
{ "editorMode": "vim" }   # 或 "normal"

# 或用 /config → Editor mode 切換
/config

# vim NORMAL 模式下:
#   /  開歷史搜尋(等同 Ctrl+R)
#   ?  顯示說明選單
#   Esc 由 INSERT 切回 NORMAL
```

**使用情境大綱**
把對話輸入框切成 vim 鍵位(NORMAL / INSERT / VISUAL),適合慣用 vim 的人;與 keybindings 各自獨立運作。

**使用情境範例**
你平常吃 vim 鍵位編輯,進 Claude Code 後打字老是不順手。設定 editorMode 為 vim 後,輸入框支援 vim 動作:按 Esc 進 NORMAL 用 hjkl 移動、dw 刪詞,要找之前的指令直接按 / 開歷史搜尋,跟你的肌肉記憶一致。

---

## keybindings.json 自訂快捷鍵

**指令怎麼下(範例)**
```
# 用 /keybindings 開啟或建立設定檔
/keybindings
# 檔案位置:%USERPROFILE%\.claude\keybindings.json

{
  "$schema": "https://www.schemastore.org/claude-code-keybindings.json",
  "bindings": [
    {
      "context": "Chat",
      "bindings": {
        "ctrl+e": "chat:externalEditor",
        "ctrl+u": null
      }
    }
  ]
}
# 需 Claude Code v2.1.18+;存檔自動套用免重啟
```

**使用情境大綱**
在 ~/.claude/keybindings.json 自訂鍵位:依 context(Chat、Global、Confirmation 等)把某組鍵綁到某個 action,設 null 可解綁預設鍵。

**使用情境範例**
你想用外部編輯器寫長 prompt,執行 /keybindings 開檔,在 Chat context 把 ctrl+e 綁到 chat:externalEditor;同時你發現 ctrl+u 容易誤觸就設成 null 解綁。存檔後不用重啟即時生效。

---

## keybindings 弦鍵(chord)與鍵位語法

**指令怎麼下(範例)**
```
{
  "bindings": [
    {
      "context": "Chat",
      "bindings": {
        "ctrl+k ctrl+s": "chat:stash",   # 弦鍵:先按 Ctrl+K 放開再按 Ctrl+S
        "ctrl+x ctrl+k": null,            # 解綁原弦鍵
        "ctrl+x": "chat:newline"          # 騰出前綴當單鍵用
      }
    }
  ]
}

# 修飾鍵:ctrl / shift / alt(=opt/meta)/ cmd(=super/win)
# 大寫字母隱含 shift(K = shift+k)
# 保留鍵不可改:Ctrl+C、Ctrl+D、Ctrl+M、Caps Lock
```

**使用情境大綱**
用空格分隔的序列定義弦鍵(連續按鍵),修飾鍵用 + 串接;把同前綴的弦鍵全解綁後可把該前綴改當單鍵。注意保留鍵與 tmux 衝突。

**使用情境範例**
你想做一組 VS Code 風的弦鍵:把 ctrl+k ctrl+s 綁到 chat:stash 暫存草稿。但你不用 ctrl+x 開頭那組弦鍵,於是全設 null 解綁,再把 ctrl+x 單鍵綁成 chat:newline。設定後用 /doctor 檢查有無與 tmux 前綴或保留鍵衝突的警告。

---

## keybindings 各 context 與常用 action 一覽

**指令怎麼下(範例)**
```
# 每個 binding 區塊都要指定一個「context」(在哪個畫面/狀態下生效)。
# 官方記載的 context(約 20 個):
#   Global          全域(任何地方)
#   Chat            主要對話輸入區
#   Autocomplete    自動完成選單開啟時
#   Settings        設定面板
#   Confirmation    權限/確認對話框
#   Tabs            分頁切換
#   Help            說明選單
#   Transcript      transcript 檢視器
#   HistorySearch   歷史搜尋(Ctrl+R)
#   Task            背景任務執行中
#   ThemePicker     主題選擇器
#   Attachments     圖片附件導覽
#   Footer          底部指示列導覽(tasks/teams/diff)
#   MessageSelector rewind / summarize 訊息選擇
#   DiffDialog      diff 檢視器導覽
#   ModelPicker     模型選擇器(effort 等級)
#   Select          一般 select / list 元件
#   Plugin          外掛對話框
#   Scroll          全螢幕模式下捲動與選字
#   Doctor          /doctor 診斷畫面

# 常用 action(namespace:action 格式),搭配對應 context:
#   Global:  app:interrupt(Ctrl+C)、app:exit(Ctrl+D)、
#            app:toggleTodos(Ctrl+T 顯示任務列)、app:toggleTranscript(Ctrl+O)、
#            app:redraw、history:search(Ctrl+R)、history:previous/next
#   Chat:    chat:submit(Enter 送出)、chat:newline(Ctrl+J 換行不送出)、
#            chat:cancel(Esc)、chat:killAgents(Ctrl+X Ctrl+K 停掉所有背景子代理)、
#            chat:externalEditor、chat:stash、chat:modelPicker、
#            chat:thinkingToggle、chat:fastMode、chat:imagePaste
#   Autocomplete: autocomplete:accept(Tab)、autocomplete:dismiss、previous/next
#   ModelPicker:  modelPicker:increaseEffort/decreaseEffort、modelPicker:thisSessionOnly(s)
#   Scroll:  scroll:pageUp/pageDown、scroll:top/bottom、selection:copy、selection:extend*
#   HistorySearch: historySearch:next、historySearch:accept、historySearch:cycleScope(Ctrl+S)
#   Task:    task:background(Ctrl+B)
#   ThemePicker:  theme:toggleSyntaxHighlighting(Ctrl+T)

# 需 Claude Code v2.1.18+;改 keybindings.json 自動套用免重啟。
```

**使用情境大綱**
keybindings 不是只有 Chat 一個 context。官方記載約 20 個 context(Global、Chat、Autocomplete、ModelPicker、Scroll、HistorySearch、Task、ThemePicker 等),每個 context 有各自可綁的 action(如 chat:submit、chat:killAgents、app:toggleTodos、history:search)。綁鍵前先確認你的目標動作屬於哪個 context,綁錯 context 不會生效。

**使用情境範例**
你想把「停掉所有背景子代理」改成更順手的鍵:那是 Chat context 的 chat:killAgents(預設 Ctrl+X Ctrl+K)。你又想在全域用單鍵切任務列顯示,那是 Global context 的 app:toggleTodos。於是在 keybindings.json 開兩個區塊分別指定 context: "Chat" 與 context: "Global" 各綁各的,而不是全塞進 Chat 導致 app:toggleTodos 綁了沒反應。最後用 /doctor 檢查有無無效 context 或衝突警告。

---

## env 環境變數(settings.json env 區塊)

**指令怎麼下(範例)**
```
{
  "env": {
    "CLAUDE_CODE_USE_POWERSHELL_TOOL": "1",
    "CLAUDE_CODE_ENABLE_TELEMETRY": "1",
    "MAX_THINKING_TOKENS": "0",
    "DISABLE_AUTOUPDATER": "1",
    "ANTHROPIC_DEFAULT_OPUS_MODEL": "claude-opus-4-8"
  }
}

# 也可在啟動前於 PowerShell 直接設(只影響該 session)
$env:ANTHROPIC_MODEL = "sonnet"
$env:CLAUDE_CODE_EFFORT_LEVEL = "high"
claude
```

**使用情境大綱**
在 settings.json 的 env 區塊設環境變數讓每個 session 自動帶入,或在 PowerShell 用 $env:NAME = "值" 臨時設定;控制遙測、自動更新、模型別名解析、思考預算等。

**使用情境範例**
你的維運機要關掉自動更新並固定 opus 別名指向特定版本,就在使用者 settings.json 的 env 設 DISABLE_AUTOUPDATER=1 與 ANTHROPIC_DEFAULT_OPUS_MODEL=claude-opus-4-8;若只想這次 session 換成 sonnet 跑,啟動前在 PowerShell 打 $env:ANTHROPIC_MODEL = "sonnet"; claude 即可。

---

## settings 優先序與 $schema 驗證

**指令怎麼下(範例)**
```
# 優先序(高 → 低)
# 1. Managed(企業派送:檔案/登錄檔)
# 2. 命令列旗標
# 3. .claude\settings.local.json(本地)
# 4. .claude\settings.json(專案)
# 5. %USERPROFILE%\.claude\settings.json(使用者)

# 在設定檔頂端加 $schema 取得編輯器自動完成與驗證
{
  "$schema": "https://json.schemastore.org/claude-code-settings.json",
  "model": "opus"
}
```

**使用情境大綱**
了解多層設定的合併與覆蓋順序(managed > 旗標 > local > 專案 > 使用者),並在 JSON 頂端加 $schema 讓 VS Code / Cursor 自動驗證鍵名與值。

**使用情境範例**
你發現專案裡 model 怎麼設都被蓋掉,查優先序才知道是企業 managed settings 鎖了;同時你在自己的 settings.json 頂端加上 $schema,之後在 VS Code 編輯時鍵名打錯會立刻標紅,不再因拼錯設定鍵而默默失效。

---

## permissions 權限規則(allow / deny / ask)

**指令怎麼下(範例)**
```
{
  "permissions": {
    "allow": [
      "Bash(npm run lint)",
      "Bash(sqlcmd -E *)"
    ],
    "deny": [
      "Bash(curl *)",
      "Read(./.env)",
      "Read(./secrets/**)"
    ],
    "ask": []
  }
}
```

**使用情境大綱**
用 allow / deny / ask 三類規則控制哪些工具與指令可直接執行、要擋掉、或每次都問,降低權限提示並守住危險操作。

**使用情境範例**
你想讓常用的唯讀 sqlcmd 查詢免問直接跑,就把 Bash(sqlcmd -E *) 加進 allow;同時把會外連的 Bash(curl *) 與讀 .env、secrets 的規則放 deny,確保生產環境的維運 session 不會誤連外網或外洩機密。
