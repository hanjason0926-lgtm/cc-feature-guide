# CLI 啟動旗標與 IDE 整合

## 啟動互動式工作階段 (claude / claude "query")

**指令怎麼下(範例)**
```
# 直接啟動互動式工作階段
claude

# 啟動時就帶入第一個提示
claude "explain this project"
```

**使用情境大綱**
最基本的啟動方式:在專案目錄打開一個可持續對話的 Claude Code 工作階段;後面接字串可直接帶入開場提示。

**使用情境範例**
你切到某個 .NET 維運專案資料夾,想讓 Claude 先幫你看懂整個專案結構,於是執行 claude "用繁中說明這個專案的目錄結構與進入點",省去進去後再打第一句的步驟。

---

## Headless 列印模式 -p / --print

**指令怎麼下(範例)**
```
# 問一個問題,印出答案就結束(不進互動模式)
claude -p "What does the auth module do?"

# 限制可用工具,讓自動化跑得順
claude -p "Find and fix the bug in auth.py" --allowedTools "Read,Edit,Bash"
```

**使用情境大綱**
用 -p(--print)以非互動方式跑一次性查詢,印出結果後直接結束,適合腳本、CI 與排程任務。

**使用情境範例**
你要在每晚的排程裡讓 Claude 自動檢查某支 SQL 部署腳本有沒有明顯問題,於是寫成 claude -p "檢查這支腳本的風險",把輸出收進日誌,不需要人坐在終端機前互動。

---

## 管線輸入 (cat file | claude -p)

**指令怎麼下(範例)**
```
# PowerShell 把檔案內容透過管線餵給 Claude
Get-Content build-error.txt | claude -p "concisely explain the root cause of this build error"

# 把結果導向到檔案
Get-Content build-error.txt | claude -p "explain root cause" | Out-File output.txt
```

**使用情境大綱**
Headless 模式會讀 stdin,因此可以把任何指令輸出或檔案內容用管線餵進去,再把回答導向到檔案,像一般 CLI 工具一樣串接(注意上限 10MB)。

**使用情境範例**
某次建置紅了一大串錯誤,你把 build-error.txt 用 Get-Content 管線丟給 claude -p 要它精簡講出根因,並 Out-File 存成報告貼到工單裡,不必自己逐行讀 log。

---

## 繼續最近對話 --continue / -c

**指令怎麼下(範例)**
```
# 繼續目前目錄最近一次對話(互動)
claude -c

# 在 headless 模式繼續最近對話
claude -c -p "Check for type errors"

# 連續追問同一條對話
claude -p "Review this codebase for performance issues"
claude -p "Now focus on the database queries" --continue
```

**使用情境大綱**
載入「目前目錄最近一次」的對話脈絡繼續往下,不必重述背景;互動與 headless 皆適用。

**使用情境範例**
你早上請 Claude 看過一輪效能問題,午休回來想接著只看資料庫查詢的部分,直接 claude -c -p "接著只專注在資料庫查詢",它記得早上看過的全部脈絡。

---

## 依 ID 或名稱續接工作階段 --resume / -r

**指令怎麼下(範例)**
```
# 用名稱或 ID 續接,沒帶參數則跳出選單
claude --resume auth-refactor
claude -r "auth-refactor" "Finish this PR"

# 在 headless 腳本中擷取 session_id 再續接
$sid = (claude -p "Start a review" --output-format json | ConvertFrom-Json).session_id
claude -p "Continue that review" --resume $sid
```

**使用情境大綱**
精準續接「特定」工作階段(用 session ID 或自訂名稱);不帶參數時會跳互動選單讓你挑。背景工作階段也會出現在選單(標記 bg)。

**使用情境範例**
你昨天命名了一個 auth-refactor 的對話,今天要把那條 PR 收尾,直接 claude --resume auth-refactor "幫我把這條 PR 完成",不用翻昨天的脈絡。

---

## 續接時另開分支 --fork-session

**指令怎麼下(範例)**
```
# 續接舊對話,但建立新的 session ID,不污染原始紀錄
claude --resume abc123 --fork-session
```

**使用情境大綱**
搭配 --resume 或 --continue 使用:載入舊對話的脈絡,但開一個新的 session ID,讓你從某個點分岔出去做實驗而不動到原始工作階段。

**使用情境範例**
一條既有對話已經把背景建好了,你想拿同樣脈絡試一個比較激進的改法但不想覆蓋原紀錄,於是用 --resume abc123 --fork-session 分岔出新 session 來試。

---

## 指定模型 --model

**指令怎麼下(範例)**
```
# 用別名指定
claude --model opus
claude --model sonnet

# 用完整模型名稱
claude --model claude-sonnet-4-6
```

**使用情境大綱**
為這次工作階段指定模型(別名 sonnet/opus/haiku/fable 或完整模型 ID),會覆蓋 model 設定與 ANTHROPIC_MODEL 環境變數。

**使用情境範例**
一般維運查詢你想省額度用 sonnet,但碰到一個很難的鎖死分析,你改用 claude --model opus 開一個專門啃難題的工作階段。

---

## 備援模型鏈 --fallback-model

**指令怎麼下(範例)**
```
# 主模型過載或不可用時,依序退到後面的模型
claude --fallback-model sonnet,haiku
```

**使用情境大綱**
當主模型過載或不可用(例如已退役)時,自動退到指定的備援模型;可給逗號分隔的清單依序嘗試。

**使用情境範例**
你在跑一個會持續很久的 headless 批次,擔心尖峰時段主模型過載中斷,於是加上 --fallback-model sonnet,haiku 讓它自動降級續跑而不是直接失敗。

---

## 跳過權限提示 --dangerously-skip-permissions

**指令怎麼下(範例)**
```
# 完全跳過權限提示(等同 --permission-mode bypassPermissions)
claude --dangerously-skip-permissions

# 不在 bypass 模式啟動,但把它加進 Shift+Tab 可切換的循環裡
claude --permission-mode plan --allow-dangerously-skip-permissions
```

**使用情境大綱**
--dangerously-skip-permissions 直接跳過所有權限提示(等同 bypassPermissions);--allow-dangerously-skip-permissions 則只是把該模式加進 Shift+Tab 循環,讓你之後再切。生產環境務必謹慎,建議只在隔離沙箱使用。

**使用情境範例**
你在一個沒有外網、完全隔離的測試 VM 裡要 Claude 一口氣跑完整套重構,不想一直被權限視窗打斷,才用 --dangerously-skip-permissions;在生產 DB Server 上你絕不會這樣下。

---

## 權限模式 --permission-mode

**指令怎麼下(範例)**
```
# 以指定權限模式啟動
claude --permission-mode plan
claude --permission-mode acceptEdits
claude --permission-mode dontAsk

# headless 鎖定 CI 用 dontAsk
claude -p "Apply the lint fixes" --permission-mode acceptEdits
```

**使用情境大綱**
以指定的權限模式開場:default、acceptEdits、plan、auto、dontAsk、bypassPermissions,會覆蓋設定檔的 defaultMode。dontAsk 適合鎖定的 CI 跑批。

**使用情境範例**
你要 Claude 自動套用一批 lint 修正但不想逐檔批准寫入,於是 headless 跑 claude -p "套用 lint 修正" --permission-mode acceptEdits,讓它直接改檔但仍擋下未授權的 shell 與網路。

---

## 自動核可工具 --allowedTools / 限制工具 --tools

**指令怎麼下(範例)**
```
# 指定哪些工具可免提示執行(權限規則語法)
claude -p "Run the test suite and fix any failures" --allowedTools "Bash,Read,Edit"

# 用前綴比對只放行特定指令(注意 * 前要有空格)
claude -p "create a commit" --allowedTools "Bash(git diff *),Bash(git status *),Bash(git commit *)"

# 限制 Claude 只能用哪些內建工具
claude --tools "Bash,Edit,Read"
```

**使用情境大綱**
--allowedTools 列出可免權限提示直接執行的工具(支援 Bash(git diff *) 這類前綴比對);--tools 則限制 Claude 整體能用哪些內建工具。兩者常用於 headless 自動化。

**使用情境範例**
你要 Claude 自動跑測試並修掉失敗,於是 --allowedTools "Bash,Read,Edit" 讓它能執行測試與改檔不被打斷;另一個只給它讀的場景則用 --allowedTools "Read" 把它鎖成唯讀分析。

---

## 輸出格式 --output-format (text/json/stream-json)

**指令怎麼下(範例)**
```
# 結構化 JSON 輸出(含 result、session_id、成本等中介資料)
claude -p "Summarize this project" --output-format json

# PowerShell 解析 JSON 取出純文字結果
(claude -p "Summarize this project" --output-format json | ConvertFrom-Json).result

# 串流式 JSON(逐 token)
claude -p "Explain recursion" --output-format stream-json --verbose --include-partial-messages
```

**使用情境大綱**
控制 headless 回應格式:text(預設)、json(結構化,含 session_id 與 total_cost_usd 成本)、stream-json(逐行 JSON 即時串流)。是腳本擷取結果與追蹤花費的關鍵。

**使用情境範例**
你想把 Claude 的回答與這次花了多少錢一起記進報表,於是用 --output-format json 跑,再用 ConvertFrom-Json 取 .result 與 .total_cost_usd 寫進你的成本追蹤表。

---

## 結構化輸出 schema --json-schema

**指令怎麼下(範例)**
```
# 讓輸出符合指定的 JSON Schema,結果放在 structured_output 欄位
claude -p "Extract the main function names from auth.py" --output-format json --json-schema '{"type":"object","properties":{"functions":{"type":"array","items":{"type":"string"}}},"required":["functions"]}'
```

**使用情境大綱**
搭配 --output-format json,要求 Claude 完成工作後輸出符合你給定 JSON Schema 的結構化資料(放在 structured_output 欄位),方便下游程式直接消費。

**使用情境範例**
你要寫一個工具自動抽出某檔案裡所有函式名稱餵進另一個系統,於是用 --json-schema 指定一個含 functions 字串陣列的結構,確保拿到乾淨可解析的 JSON 而不是自由文字。

---

## 輸入格式 --input-format (text/stream-json)

**指令怎麼下(範例)**
```
# 在 print 模式指定輸入格式為串流 JSON
claude -p --output-format json --input-format stream-json

# 串流進串流出並回放使用者訊息以供確認
claude -p --input-format stream-json --output-format stream-json --verbose --replay-user-messages
```

**使用情境大綱**
指定 print 模式的輸入格式(text 或 stream-json),讓你用串流 JSON 把多則訊息餵進 Claude,適合做雙向串流的程式化整合。

**使用情境範例**
你在寫一個常駐服務,要一邊把使用者訊息以 stream-json 餵進 Claude、一邊接收串流回應,於是 --input-format stream-json 搭配 --output-format stream-json 建立雙向管線。

---

## 限制回合數與預算 --max-turns / --max-budget-usd

**指令怎麼下(範例)**
```
# 限制最多 3 個代理回合(print 模式)
claude -p --max-turns 3 "query"

# 設定 API 花費上限(print 模式)
claude -p --max-budget-usd 5.00 "query"
```

**使用情境大綱**
headless 自動化的安全閘:--max-turns 限制代理回合上限(超過即以錯誤退出),--max-budget-usd 設定本次最多花多少美金後停止,避免失控跑爆。

**使用情境範例**
你要在 CI 裡讓 Claude 自動修一個 bug,但怕它陷入長迴圈燒錢,於是加 --max-turns 5 --max-budget-usd 2.00 當保險絲,超過就乾脆讓這次 job 失敗。

---

## Bare 極簡模式 --bare

**指令怎麼下(範例)**
```
# 跳過 hooks/skills/plugins/MCP/auto memory/CLAUDE.md 的自動探索,加快啟動
claude --bare -p "Summarize this file" --allowedTools "Read"

# 需要的脈絡只靠旗標明確帶入
claude --bare -p "query" --append-system-prompt "You are a reviewer" --mcp-config ./mcp.json
```

**使用情境大綱**
極簡模式:略過 hooks、skills、plugins、MCP、auto memory 與 CLAUDE.md 的自動探索,讓腳本啟動更快、且每台機器結果一致(只有你明確傳的旗標生效)。官方建議 CI/腳本用 bare,未來會成為 -p 預設。

**使用情境範例**
你的 CI 跑在多台 runner,擔心某個同事 ~/.claude 裡的 hook 或專案 .mcp.json 干擾結果,於是改用 claude --bare -p 確保每台機器只看你明確帶入的設定,結果可重現。

---

## 自訂系統提示 --append-system-prompt / --system-prompt

**指令怎麼下(範例)**
```
# 在預設系統提示後面追加指示
claude --append-system-prompt "Always use TypeScript"

# 從檔案追加
claude --append-system-prompt-file ./style-rules.txt

# 完全取代預設系統提示
claude --system-prompt "You are a Python expert"
claude --system-prompt-file ./custom-prompt.txt
```

**使用情境大綱**
四個系統提示旗標:append 系列在預設提示後追加(保留 Claude Code 的工具與安全指引),system 系列則完全取代(自負責全部)。append 與 system 可組合,但 --system-prompt 與 --system-prompt-file 互斥。

**使用情境範例**
你做一個 PR 安全審查腳本,用 gh pr diff 把 diff 管線丟給 claude -p,加 --append-system-prompt "你是資安工程師,專找漏洞",讓它在保留原本能力的前提下換上資安審查視角。

---

## 額外工作目錄 --add-dir

**指令怎麼下(範例)**
```
# 讓 Claude 可讀寫專案外的其他目錄
claude --add-dir ../apps ../lib
```

**使用情境大綱**
把專案目錄以外的資料夾加入 Claude 可讀寫的範圍(只授予檔案存取,不會載入那邊的 .claude 設定)。要永久生效則設 permissions.additionalDirectories。

**使用情境範例**
你的主專案會引用隔壁 ../shared-lib 的程式碼,想讓 Claude 同時能讀那個共用函式庫來理解相依關係,於是啟動時加 --add-dir ../shared-lib。

---

## 載入 MCP 設定 --mcp-config / --strict-mcp-config

**指令怎麼下(範例)**
```
# 從 JSON 檔載入 MCP 伺服器
claude --mcp-config ./mcp.json

# 只用 --mcp-config 指定的 MCP,忽略其他所有 MCP 設定來源
claude --strict-mcp-config --mcp-config ./mcp.json
```

**使用情境大綱**
--mcp-config 從 JSON 檔或字串載入 MCP 伺服器;--strict-mcp-config 則只信任這次傳入的 MCP、忽略全域與專案的其他 MCP 設定,確保環境乾淨可控。

**使用情境範例**
你在 headless 自動化裡踩過 MCP server 孫行程握住 stdout 導致死結的坑,於是固定用 --strict-mcp-config --mcp-config ./ci-mcp.json,只載入這次需要的 MCP,排除環境裡其他 MCP 干擾。

---

## 指定工作階段 ID --session-id

**指令怎麼下(範例)**
```
# 用指定的 UUID 當作這次對話的 session ID
claude --session-id "550e8400-e29b-41d4-a716-446655440000"
```

**使用情境大綱**
用你自己指定的 UUID 當作這次工作階段的 ID(必須是合法 UUID),方便外部系統事先決定 ID 再對應與追蹤。

**使用情境範例**
你的派工系統會先產生一個工單 UUID,想讓 Claude 的工作階段直接用同一個 ID 方便事後對帳,於是啟動時帶 --session-id 把兩邊綁在一起。

---

## 詳細輸出 --verbose

**指令怎麼下(範例)**
```
# 顯示完整逐回合輸出
claude --verbose

# 串流 JSON 時通常需要搭配 --verbose
claude -p "query" --output-format stream-json --verbose --include-partial-messages
```

**使用情境大綱**
開啟詳細記錄,顯示完整的逐回合輸出;在 stream-json 串流或要看 hook/partial 訊息時通常必須搭配。會覆蓋 viewMode 設定。

**使用情境範例**
你在 debug 一個 headless 流程為何中途卡住,改用 --output-format stream-json --verbose --include-partial-messages 把每個事件都吐出來,逐筆看它到底停在哪個工具呼叫。

---

## Git worktree 隔離工作階段 --worktree / -w

**指令怎麼下(範例)**
```
# 在隔離的 git worktree 啟動 Claude,擁有自己的分支與檔案狀態
claude --worktree feature-auth
claude -w feature-auth

# 直接從某個 PR 編號拉出 worktree
claude -w "#123"
```

**使用情境大綱**
在 <repo>/.claude/worktrees/<name> 開一個隔離的 git worktree(自己的分支與檔案狀態,共用 git 歷史),讓多個 Claude 實例平行做不同任務互不干擾;可帶 PR 編號或 URL 從該 PR 分支。

**使用情境範例**
你想同時讓兩個 Claude 各自處理一條 feature,不想它們互相覆蓋彼此的改動,於是分別用 claude -w feature-auth 與 claude -w feature-report 各開一個隔離 worktree 平行進行。

---

## 背景代理 --bg / --exec

**指令怎麼下(範例)**
```
# 以背景代理啟動,立即回傳 session ID
claude --bg "investigate the flaky test"

# 用 --exec 把 shell 指令當成背景工作跑(而非 Claude 工作階段)
claude --bg --exec 'pytest -x'
```

**使用情境大綱**
--bg 把工作階段當成背景代理啟動並立即返回(印出 session ID 與管理指令);搭配 --exec 則把一個 shell 指令當成 PTY 背景工作跑,而非啟一個 Claude 對話。

**使用情境範例**
有個偶發失敗的測試你想讓 Claude 在背景慢慢查,自己先去做別的事,於是 claude --bg "調查這個 flaky 測試",拿到 session ID 後晚點再用 claude logs <id> 看進度。

---

## agent 監看視圖與背景工作階段管理 (claude agents / attach / logs / stop)

**指令怎麼下(範例)**
```
# 開啟 agent 監看視圖
claude agents

# 以 JSON 列出進行中的工作階段(供腳本使用)
claude agents --json

# 接管、看日誌、停止某個背景工作階段
claude attach 7c5dcf5d
claude logs 7c5dcf5d
claude stop 7c5dcf5d
```

**使用情境大綱**
管理平行背景工作階段的一組子命令:agents 開監看視圖(--json 供腳本)、attach 在本終端接管、logs 看輸出、stop/rm/respawn 控制生命週期。

**使用情境範例**
你同時派了三個背景代理在跑不同調查,用 claude agents --json 在腳本裡列出狀態,挑出已完成的那個用 claude logs 7c5dcf5d 看結果,再 claude stop 把還在空轉的停掉。

---

## 安全模式 --safe-mode / --bare 排錯

**指令怎麼下(範例)**
```
# 停用所有自訂(CLAUDE.md、skills、plugins、hooks、MCP、自訂指令等)以排查設定問題
claude --safe-mode
```

**使用情境大綱**
啟動時停用幾乎所有自訂(CLAUDE.md、skills、plugins、hooks、MCP、自訂指令與 agents、output styles、自訂主題與 keybindings、status line 等),但驗證、模型、內建工具、權限仍正常;用來判斷是不是某個自訂把環境弄壞了。

**使用情境範例**
你裝了一堆 plugin 與 hook 後 Claude 行為變很怪,懷疑是設定衝突,於是先 claude --safe-mode 開一個乾淨環境驗證問題消失,確認是自訂造成的再逐項排查。

---

## teammate 顯示模式 --teammate-mode

**指令怎麼下(範例)**
```
# 設定 agent team 隊友的顯示方式
claude --teammate-mode in-process
claude --teammate-mode auto
claude --teammate-mode tmux
```

**使用情境大綱**
設定 agent team(隊友代理)如何顯示:in-process(預設)、auto、tmux,或新版的 iterm2,會覆蓋 teammateMode 設定。

**使用情境範例**
你在用 agent team 同時跑多個隊友代理,想把每個隊友拆到獨立的 tmux pane 方便分別盯著,於是啟動時加 --teammate-mode tmux。

---

## 連接 IDE --ide / /ide 指令

**指令怎麼下(範例)**
```
# 啟動時若偵測到唯一一個有效 IDE,自動連接
claude --ide

# 在外部終端機已經跑 claude 的情況下手動連接 IDE
# (在 Claude 互動提示列輸入)
/ide
```

**使用情境大綱**
把終端機裡的 Claude Code 連到你的 IDE(VS Code 或 JetBrains),啟用 IDE 原生 diff 檢視、選取內容分享與診斷分享。--ide 在啟動時自動連;在外部終端機則於 Claude 內輸入 /ide 手動連。

**使用情境範例**
你習慣用獨立終端機跑 claude,但希望它的改動 diff 顯示在 VS Code 的原生 diff 檢視裡,於是進去後輸入 /ide 連上目前開著的 VS Code,之後每次改檔都在編輯器裡看 diff 比對。

---

## VS Code 擴充功能安裝與啟動

**指令怎麼下(範例)**
```
# 在 VS Code 開啟擴充功能檢視後搜尋 "Claude Code" 安裝
# Windows 快捷鍵:Ctrl+Shift+X

# 安裝獨立 CLI 後,在整合終端機直接跑 CLI
# 開整合終端機:Ctrl+`
claude

# 從外部工具用 URI handler 開一個新分頁 (PowerShell)
Start-Process "vscode://anthropic.claude-code/open?prompt=review%20my%20changes"
```

**使用情境大綱**
VS Code 原生圖形面板:用 Ctrl+Shift+X 搜尋 Claude Code 安裝擴充功能;面板可審查/編輯計畫、@-mention 檔案、看 side-by-side diff。擴充內建一份 CLI 給聊天面板,但要在整合終端機打 claude 仍需另外安裝獨立 CLI。

**使用情境範例**
你想在 VS Code 裡直接審查 Claude 的修改 diff、選取程式碼讓它看上下文,於是用 Ctrl+Shift+X 裝好擴充功能,在編輯器右上角點 Spark 圖示開面板;同時也裝了獨立 CLI 以便在整合終端機跑 headless 腳本。

---

## VS Code 焦點切換與 @-mention 快捷鍵

**指令怎麼下(範例)**
```
# 切換焦點:編輯器 <-> Claude 輸入框
# Windows: Ctrl+Esc

# 開新對話分頁
# Windows: Ctrl+Shift+Esc

# 把目前檔案與選取行插入成 @-mention(需聚焦在編輯器)
# Windows: Alt+K  ->  例如插入 @app.ts#5-10
```

**使用情境大綱**
VS Code 擴充的核心快捷鍵:Ctrl+Esc 在編輯器與 Claude 輸入框之間切換焦點;Ctrl+Shift+Esc 開新對話分頁;Alt+K 把目前選取的檔案與行號插成 @-mention 參照。

**使用情境範例**
你在某個 .ts 檔選取了第 5 到 10 行,想針對這幾行問 Claude,於是按 Alt+K 把 @app.ts#5-10 插進提示框,再按 Ctrl+Esc 跳到 Claude 輸入框打問題,全程不離鍵盤。

---

## JetBrains 外掛安裝與快速啟動

**指令怎麼下(範例)**
```
# 1) 先安裝獨立 CLI(外掛不內建 CLI),確認可用
claude --version

# 2) 從 JetBrains Marketplace 安裝 Claude Code 外掛後重啟 IDE

# 3) 在 IDE 整合終端機直接跑,所有整合功能即啟用
claude

# 快速啟動:在編輯器按 Ctrl+Esc (Windows/Linux) 開 Claude Code
```

**使用情境大綱**
JetBrains 系列(IntelliJ、PyCharm、WebStorm、GoLand 等)透過專屬外掛整合:外掛會在整合終端機跑 claude 並連上,因此需另裝獨立 CLI。安裝後重啟 IDE,在整合終端機跑 claude 即啟用 diff 檢視與選取分享。

**使用情境範例**
你在 IntelliJ 維護一個 Java 服務,先 claude --version 確認 CLI 在 PATH,再從 Marketplace 裝 Claude Code 外掛並重啟,之後在 IDE 整合終端機跑 claude,改動就直接顯示在 IntelliJ 的 diff 檢視裡。

---

## JetBrains 檔案參照與 IDE diff 設定

**指令怎麼下(範例)**
```
# 插入檔案參照(如 @src/auth.ts#L1-99)
# Windows/Linux: Alt+Ctrl+K

# 設定 diff 顯示在 IDE 還是終端機
claude
# 進去後輸入:
/config
# 將 diff 工具設為 auto(顯示在 IDE)或 terminal(留在終端機)
```

**使用情境大綱**
JetBrains 外掛快捷鍵 Alt+Ctrl+K 插入檔案行號參照(如 @src/auth.ts#L1-99);透過 /config 把 diff 工具設成 auto 可讓改動顯示在 IDE 原生 diff 檢視,設 terminal 則留在終端機。

**使用情境範例**
你想讓 Claude 在 PyCharm 裡的改動用 IDE 的並排 diff 來審,於是在 claude 內輸入 /config 把 diff 設成 auto;審某段時再用 Alt+Ctrl+K 把 @src/auth.py#L1-99 插進提示精準指出範圍。

---

## 權限模式循環與模型切換快捷鍵 (Shift+Tab / Alt+P)

**指令怎麼下(範例)**
```
# 循環切換權限模式 default / acceptEdits / plan / 等
Shift+Tab

# 不清空提示就切換模型 (Windows/Linux)
Alt+P

# 切換延伸思考 / 快速模式 (Windows/Linux)
Alt+T   # 延伸思考
Alt+O   # 快速模式
```

**使用情境大綱**
互動模式下的一般控制快捷鍵:Shift+Tab 循環切換權限模式(default、acceptEdits、plan 等);Alt+P 不清空目前提示就換模型;Alt+T 切換延伸思考;Alt+O 切換快速模式。

**使用情境範例**
你先用 plan 模式讓 Claude 規劃,看完計畫後按 Shift+Tab 切到 acceptEdits 讓它放手改;中途覺得這題需要更強模型,又按 Alt+P 直接換成 opus,提示框內容都不會被清掉。

---

## 互動模式中斷與工作階段控制 (Esc / Ctrl+C / Ctrl+D / Esc Esc)

**指令怎麼下(範例)**
```
# 中斷 Claude 目前的回應或工具呼叫(保留已完成的工作)
Esc

# 中斷執行中的操作;若沒在跑則第一下清空輸入、第二下離開
Ctrl+C

# 送出 EOF 離開工作階段
Ctrl+D

# 輸入框有字時清空草稿並存入歷史;輸入框空白時打開 rewind 倒帶選單
Esc Esc
```

**使用情境大綱**
互動工作階段的中斷與控制:Esc 中途打斷 Claude 以便改方向(保留已完成部分);Ctrl+C 中斷/清空/離開;Ctrl+D 直接離開;連按兩下 Esc 清草稿或在空白時叫出 rewind 倒帶選單。

**使用情境範例**
Claude 跑到一半你發現它理解錯了方向,按 Esc 立刻打斷,它保留已做的部分等你補充;另一次你想回到幾步前的程式碼狀態,在空白輸入框連按 Esc Esc 叫出 rewind 選單還原。

---

## Shell 模式與背景工作 (! 前綴 / Ctrl+B)

**指令怎麼下(範例)**
```
# 在提示列以 ! 前綴直接跑 shell 指令,輸出加入對話脈絡
! npm test
! git status

# 把執行中的 Bash 工具或指令移到背景(tmux 使用者按兩下)
Ctrl+B
```

**使用情境大綱**
! 前綴讓你不經 Claude 直接跑 shell 指令,輸出加入對話脈絡(新版會自動就輸出回應);Ctrl+B 把長時間執行的 Bash 工作移到背景,讓你邊跑邊繼續對話。

**使用情境範例**
你想讓 Claude 看測試結果再解釋失敗,於是直接打 ! npm test,輸出進到脈絡後它自動分析哪幾個案例掛了;另一次起了個 dev server,按 Ctrl+B 把它丟到背景繼續跟 Claude 討論。

---

## 歷史反向搜尋與轉錄檢視 (Ctrl+R / Ctrl+O)

**指令怎麼下(範例)**
```
# 互動式反向搜尋指令歷史
Ctrl+R
# 再按 Ctrl+R 循環較舊的符合項;Ctrl+S 切換搜尋範圍(本工作階段/本專案/全部)

# 切換轉錄檢視(顯示詳細工具用量與執行細節)
Ctrl+O
```

**使用情境大綱**
Ctrl+R 互動式反向搜尋你之前打過的提示(可用 Ctrl+S 切換範圍);Ctrl+O 切換轉錄檢視,展開詳細工具用量與被收合的 MCP 呼叫。

**使用情境範例**
你記得幾天前打過一個很好用的長提示但懶得重打,按 Ctrl+R 輸入關鍵字把它撈回來;另外想看 Claude 這輪到底呼叫了哪些工具與 MCP,按 Ctrl+O 展開轉錄逐項檢視。

---

## 多行輸入快捷鍵 (Ctrl+J / \\+Enter / Shift+Enter)

**指令怎麼下(範例)**
```
# 任何終端機都可用的多行輸入
Ctrl+J

# 反斜線加 Enter(所有終端機通用)
\ + Enter

# 原生支援 Shift+Enter 的終端機(Windows Terminal 等)
Shift+Enter

# 在 VS Code/Cursor/Zed 等需先執行一次安裝綁定
/terminal-setup
```

**使用情境大綱**
在提示框輸入多行的方式:Ctrl+J 任何終端機都行;反斜線+Enter 通用;Shift+Enter 在 Windows Terminal 等原生支援;VS Code/Cursor/Zed 等需先跑 /terminal-setup 安裝綁定。

**使用情境範例**
你要貼一段帶換行的需求說明又不想中途送出,在 Windows Terminal 用 Shift+Enter 分行;換到 VS Code 整合終端機發現 Shift+Enter 沒作用,先跑一次 /terminal-setup 安裝綁定就好了。

---

## Vim 編輯模式

**指令怎麼下(範例)**
```
# 透過 /config -> Editor mode 啟用 vim 模式
/config

# 啟用後在提示框可用 vim 操作,例如:
# Esc 進 NORMAL 模式;i 插入;dd 刪行;yy 複製行;p 貼上;u 復原
```

**使用情境大綱**
在 /config 的 Editor mode 啟用 vim 風格編輯,提示框即支援 NORMAL/INSERT/VISUAL 模式與 h/j/k/l、dd、yy、ciw、文字物件等 vim 操作。

**使用情境範例**
你是重度 vim 使用者,覺得在提示框用方向鍵改長提示很慢,於是進 /config 開 Editor mode 的 vim,之後用 ciw 改字、dd 刪行、u 復原,編輯提示像在 vim 裡一樣順手。
