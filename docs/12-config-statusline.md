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

# v2.1.181 以後:不開選單直接設單一項
claude /config verbose=true
claude /config model="haiku"
claude /config autoUpdatesChannel="stable"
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

# settings.json(max/ultracode 不接受)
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
# 用 /config 選單切換(/output-style 已於 v2.1.91 移除)
/config
# → 選 Output style → Default / Proactive / Explanatory / Learning

# 或直接寫設定檔
{ "outputStyle": "Explanatory" }

# 切換後需 /clear 或開新 session 才生效
```

**使用情境大綱**
改變 Claude 回應的角色、語氣與格式(改的是系統提示,不是知識);內建 Default、Proactive、Explanatory、Learning 四種。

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

## subagentStatusLine 子代理狀態列

**指令怎麼下(範例)**
```
{
  "subagentStatusLine": {
    "type": "command",
    "command": "~/.claude/subagent-statusline.sh"
  }
}

# 腳本從 stdin 收一個 JSON(含 tasks 陣列),
# 每列輸出一行 {"id":"<task id>","content":"<row body>"}
```

**使用情境大綱**
自訂 agent 面板裡每個子代理那一列的呈現格式,取代預設的 name·description·token 數;輸入含 tasks 陣列,逐列輸出 JSON 覆寫。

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
