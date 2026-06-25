# 子代理與 Agent 類型 (Subagents)

## 內建 Explore 子代理(快速唯讀探索)

**指令怎麼下(範例)**
```
Use the Explore subagent to find where authentication is handled, medium thoroughness

或直接用自然語言觸發,Claude 會自動委派:
找出這個 codebase 裡所有呼叫 MIS_OPEN 連線字串的地方,只回報檔名與行號
```

**使用情境大綱**
需要在大型 codebase 裡搜尋、理解程式碼但不做任何修改時使用;跑 Haiku 模型、唯讀工具,探索結果不污染主對話。

**使用情境範例**
你接手一個陌生的 SSIS lineage 工具專案,想知道三個入口腳本各自怎麼讀 server profile。直接叫 Explore 子代理「medium thoroughness」去翻,它在自己的 context 用 Read/Grep/Glob 把整個目錄掃過,只回傳一份摘要(哪幾個檔、哪幾個函式負責),你的主對話不會被一堆檔案內容塞爆。Explore 會略過 CLAUDE.md 與 git status 以求快與省。

---

## 內建 Plan 子代理(plan mode 下的研究)

**指令怎麼下(範例)**
```
# 先進入 plan mode(Shift+Tab 切換,或啟動時帶旗標)
claude --permission-mode plan

# 進入 plan mode 後直接描述需求,Claude 會自動委派 Plan 子代理做唯讀研究
我想重構連線模組改用 AD 驗證,先研究現況再給我計畫
```

**使用情境大綱**
在 plan mode 規劃階段,Claude 把 codebase 研究丟給 Plan 子代理,讓探索輸出留在獨立 context,主對話維持唯讀。

**使用情境範例**
你要改一個生產維運腳本但不想直接動手,先切 plan mode。Claude 需要先搞懂現有程式結構,就委派 Plan 子代理(唯讀、繼承主對話模型)去蒐集脈絡,回來後給你一份完整計畫,你看過再決定是否執行。符合你「生產環境預設只查、改設定要先說」的習慣。

---

## 內建 general-purpose 子代理(複雜多步驟任務)

**指令怎麼下(範例)**
```
Use the general-purpose subagent to research the API module and then refactor the three duplicated helpers it finds

# 也可在啟動時把整個 session 設成 general-purpose:
claude --agent general-purpose
```

**使用情境大綱**
任務同時需要探索與實際修改、需要多步驟相依推理時使用;擁有全部工具、繼承主對話模型。

**使用情境範例**
你要做一個既要全面調查又要動手改的工作,例如「找出所有寫死的 server IP 並改成讀設定檔」。這需要先搜尋(探索)再編輯(修改),且步驟彼此相依,適合交給 general-purpose。它和 Explore/Plan 不同,可被 resume 繼續未完成的工作。

---

## 內建 statusline-setup 子代理(設定狀態列)

**指令怎麼下(範例)**
```
/statusline

# 執行後 Claude 會自動委派 statusline-setup(Sonnet)幫你產生狀態列設定
# 你也可以順帶描述想要的內容,例如:
/statusline 顯示目前 git 分支、模型名稱與工作目錄
```

**使用情境大綱**
執行 /statusline 設定終端機底部狀態列時,Claude 自動叫用此 Sonnet 子代理產生設定,通常不需手動指名。

**使用情境範例**
你想讓 Claude Code 視窗底部固定顯示目前分支與使用的模型,輸入 /statusline 並描述需求。Claude 委派 statusline-setup 子代理幫你寫好 statusLine 設定並套用,不必自己手刻 JSON。

---

## 內建 claude-code-guide 子代理(Claude Code 使用指南)

**指令怎麼下(範例)**
```
# 直接問 Claude Code 本身的功能,Claude 會自動委派 claude-code-guide(Haiku)
子代理的 frontmatter 有哪些欄位?
hooks 的 SubagentStop 事件怎麼設定?
```

**使用情境大綱**
當你詢問 Claude Code 自身功能、設定、旗標用法時,Claude 自動委派此 Haiku 子代理回答,通常不需手動指名。

**使用情境範例**
你不確定 --agents CLI 旗標的 JSON 格式,直接在對話裡問「--agents 旗標怎麼用」。Claude 委派 claude-code-guide(快速、便宜的 Haiku)查官方知識回你,省得你自己翻文件。

---

## 用 /agents 互動介面建立與管理子代理

**指令怎麼下(範例)**
```
/agents

# 介面操作流程(官方建議的建立方式):
# 1. 切到 Library 分頁 → Create new agent
# 2. 選位置:Personal(~/.claude/agents/)或 Project(.claude/agents/)
# 3. 選 Generate with Claude,描述用途讓 Claude 產生 name/description/system prompt
# 4. 選工具(例如只勾 Read-only tools)
# 5. 選模型(sonnet/opus/haiku)、顏色、記憶範圍
# 6. 按 s 或 Enter 儲存(按 e 儲存並開編輯器)
```

**使用情境大綱**
用 /agents 開啟分頁式介面,可檢視/建立/編輯/刪除子代理,並查看 Running 分頁裡正在執行的子代理。這是官方推薦的建立方式。

**使用情境範例**
你常常重複叫 Claude「幫我審查這次改動,只看不要改」。與其每次重打指令,輸入 /agents 走精靈建一個 code-reviewer 子代理,選 Personal 範圍存到 ~/.claude/agents/,工具只勾唯讀,模型選 Sonnet。建好後所有專案都能用,且立即生效不必重啟。

---

## 手動撰寫 .claude/agents/ 子代理檔(YAML frontmatter + system prompt)

**指令怎麼下(範例)**
```
# 檔案:.claude/agents/code-reviewer.md(專案層級,可進版控)
# 或 ~/.claude/agents/code-reviewer.md(使用者層級,跨所有專案)
# 內容如下(--- 之間是 frontmatter,下方 Markdown 內文即 system prompt):

---
name: code-reviewer
description: Reviews code for quality and best practices
tools: Read, Glob, Grep
model: sonnet
---

You are a code reviewer. When invoked, analyze the code and provide
specific, actionable feedback on quality, security, and best practices.

# 注意:直接在磁碟新增/改檔需重啟 session 才會載入;
# 透過 /agents 介面建立則立即生效。
```

**使用情境大綱**
子代理就是帶 YAML frontmatter 的 Markdown 檔,只有 name 與 description 必填。同名子代理的載入優先序(由高到低):Managed settings(組織層級,最高)、--agents CLI 旗標、.claude/agents/(專案)、~/.claude/agents/(個人)、plugin 的 agents/ 目錄(最低)。注意 plugin 子代理基於安全考量不支援 hooks、mcpServers、permissionMode 這三個欄位(載入時會被忽略),需要這些功能就把檔案複製到 .claude/agents/ 或 ~/.claude/agents/。

**使用情境範例**
你的團隊維運 MSSQL,想把「唯讀 SQL 查詢驗證員」標準化並進版控。在 repo 的 .claude/agents/db-reader.md 手寫一個檔,frontmatter 設 tools: Bash 並掛 PreToolUse hook 擋掉 INSERT/UPDATE/DELETE,內文寫清楚「只能跑 SELECT」。check-in 後同事 pull 下來就有同一個子代理,符合你生產 DB 預設只查的原則。

---

## 完整 frontmatter 欄位清單(只有 name / description 必填)

**指令怎麼下(範例)**
```
# 一份用滿欄位的子代理檔(只列出欄位名稱,實際照需要取用):
---
name: full-spec-agent          # 必填:小寫字母與連字號的唯一識別名
description: When to delegate  # 必填:Claude 用它判斷何時委派
tools: Read, Grep, Glob        # 工具白名單,省略則繼承全部
disallowedTools: Write, Edit   # 工具黑名單,從繼承或指定的清單中移除
model: sonnet                  # sonnet/opus/haiku/fable/完整ID/inherit,省略=inherit
permissionMode: plan           # default/acceptEdits/auto/dontAsk/bypassPermissions/plan
maxTurns: 20                   # 子代理停手前的最大 agentic 回合數
skills:                        # 啟動時把這些 skill 全文注入 context
  - api-conventions
mcpServers:                    # 授予此子代理的 MCP server(可內嵌定義或引用既有)
  - github
hooks:                         # 只在此子代理活躍時生效的生命週期 hook
  PreToolUse: [...]
memory: project                # 跨 session 持久記憶範圍:user/project/local
background: true               # true=一律以背景任務執行,預設 false
effort: high                   # low/medium/high/xhigh/max,覆蓋 session 的 effort
isolation: worktree            # 在暫時 git worktree 跑,拿到 repo 隔離副本
color: blue                    # 任務清單與 transcript 顯示色(red/blue/green/...)
initialPrompt: Start here      # 以 --agent 當主 session 時自動送出的第一個 user turn
---
```

**使用情境大綱**
子代理 frontmatter 共支援這些欄位:name、description、tools、disallowedTools、model、permissionMode、maxTurns、skills、mcpServers、hooks、memory、background、effort、isolation、color、initialPrompt,其中只有 name 與 description 必填,其餘省略時各有預設。--agents CLI 旗標傳的 JSON 也接受同一組欄位(系統提示用 prompt 鍵,等同檔案版的 Markdown 內文)。

**使用情境範例**
你想一次掌握能調哪些旋鈕,而不是每次翻文件。把這份清單當成 checklist:要省成本就設 model 與 effort,要隔離就設 isolation,要長記憶就設 memory,要限制工具就用 tools/disallowedTools。例如一個 MSSQL 唯讀稽核子代理可能同時用到 tools(只給 Read/Bash)、permissionMode: plan、hooks(擋寫入)、memory: project(累積 schema 知識)、color(讓你在面板一眼認出),其餘欄位留空走預設即可。

---

## 設定子代理工具與權限(tools / disallowedTools / permissionMode)

**指令怎麼下(範例)**
```
# 用 tools 當白名單,只允許這幾個工具:
---
name: safe-researcher
description: Research agent with restricted capabilities
tools: Read, Grep, Glob, Bash
---

# 或用 disallowedTools 當黑名單,繼承全部工具但禁止寫檔:
---
name: no-writes
description: Inherits every tool except file writes
disallowedTools: Write, Edit
---

# permissionMode 控制權限提示行為(plan = 唯讀探索):
# default / acceptEdits / auto / dontAsk / bypassPermissions / plan
```

**使用情境大綱**
用 tools(白名單)或 disallowedTools(黑名單)限制子代理能用的工具;兩者並存時先套 disallowedTools 再以 tools 過濾。permissionMode 控制權限提示。

**使用情境範例**
你要一個只做調查、絕對不能改到生產設定檔的子代理。在 frontmatter 設 tools: Read, Grep, Glob, Bash,它就無法 Write/Edit;預設情況下這份白名單也擋掉所有 MCP 工具。若這個子代理仍需要某台 MCP server,可另外用 mcpServers frontmatter 欄位把該 server 授予它,並在 tools 用 mcp__<server> 或 mcp__<server>__* 樣式一次授予整台 server 的工具。再把 permissionMode 設成 plan,整個就是唯讀探索模式,跑到生產環境也安全。

---

## 預載 skills 進子代理(skills 欄位)

**指令怎麼下(範例)**
```
---
name: api-developer
description: Implement API endpoints following team conventions
skills:
  - api-conventions
  - error-handling-patterns
---

Implement API endpoints. Follow the conventions and patterns from the preloaded skills.
```

**使用情境大綱**
skills 欄位在子代理啟動時就把指定 skill 的全文(不只是描述)注入它的 context,讓它一開始就帶著領域知識,不必執行中再去發現與載入。這個欄位只控制「預載哪些」,不影響它能不能用其他 skill:沒列的專案/使用者/plugin skill 仍可透過 Skill 工具呼叫。要完全禁止用 skill,就別把 Skill 放進 tools 或把它加進 disallowedTools。注意:設了 disable-model-invocation: true 的 skill 無法被預載,缺漏或停用的 skill 會被略過並記進 debug log。

**使用情境範例**
你有一個專門照團隊規範實作 API 的子代理,團隊規範與錯誤處理模式都已寫成 skill。與其每次叫它時再請它去翻,不如在 frontmatter 的 skills 列出 api-conventions 與 error-handling-patterns,它一啟動就已經把兩份規範全文讀進腦袋,直接照著寫,省去探索往返。

---

## 把 MCP server 限定授予某子代理(mcpServers 欄位)

**指令怎麼下(範例)**
```
---
name: browser-tester
description: Tests features in a real browser using Playwright
mcpServers:
  # 內嵌定義:只限這個子代理使用
  - playwright:
      type: stdio
      command: npx
      args: ["-y", "@playwright/mcp@latest"]
  # 用名稱引用:重用 session 已設定好的 server
  - github
---

Use the Playwright tools to navigate, screenshot, and interact with pages.
```

**使用情境大綱**
mcpServers 欄位可給子代理用主對話沒有的 MCP server。每個項目要嘛是內嵌定義(用 .mcp.json 同一套 stdio/http/sse/ws schema,以 server 名為 key),要嘛是引用既有 server 的字串。內嵌的 server 在子代理啟動時連線、結束時斷線;字串引用則共用父 session 連線。把某台 server 只內嵌在這裡而不寫進 .mcp.json,可避免它的工具描述佔用主對話 context。注意 plugin 子代理不支援 mcpServers;且 --strict-mcp-config、managed MCP 設定、allowedMcpServers/deniedMcpServers 等限制也會套用到子代理 frontmatter 宣告的 server。

**使用情境範例**
你只有某個瀏覽器測試子代理需要 Playwright MCP,主對話完全用不到,也不想讓它的工具描述一直吃主對話 context。就把 playwright 內嵌在這個子代理的 mcpServers,順手用字串引用一台已設好的 github server。子代理拿到這些工具,父對話保持乾淨;子代理跑完,內嵌的 server 自動斷線。

---

## 持久記憶(memory 欄位:跨 session 累積知識)

**指令怎麼下(範例)**
```
---
name: code-reviewer
description: Reviews code for quality and best practices
memory: project
---

You are a code reviewer. As you review code, update your agent memory with
patterns, conventions, and recurring issues you discover.
```

**使用情境大綱**
memory 欄位給子代理一個跨對話保留的目錄,讓它把 codebase 模式、除錯心得、架構決策累積起來。三種範圍對應不同目錄:user 存 ~/.claude/agent-memory/<name>/(跨所有專案),project 存 .claude/agent-memory/<name>/(專案專屬、可進版控,官方建議的預設),local 存 .claude/agent-memory-local/<name>/(專案專屬但不進版控)。啟用後:子代理的系統提示會帶上讀寫該目錄的指示、會自動載入該目錄 MEMORY.md 的前 200 行或 25KB(以先到者為準,並附上超量時整理 MEMORY.md 的指示)、並自動開啟 Read/Write/Edit 工具讓它管理自己的記憶檔。

**使用情境範例**
你的 MSSQL 稽核子代理每次都要重新摸索 schema 與常見地雷,很浪費。設 memory: project 後,請它「開工前先看你的記憶、收工後把學到的存進記憶」。幾次下來 .claude/agent-memory/db-reader/MEMORY.md 就累積出制度化知識(institutional knowledge):哪些表常被誤用、哪些查詢要加什麼過濾,而且因為在 project 範圍,同事 pull 下來就共享同一份記憶。

---

## 在隔離的 git worktree 跑子代理(isolation: worktree)

**指令怎麼下(範例)**
```
---
name: experimental-refactor
description: Tries risky refactors in an isolated copy of the repo
isolation: worktree
---

You may make sweeping changes; they are written to a throwaway worktree.
```

**使用情境大綱**
isolation 設成 worktree 時,子代理會在一個暫時的 git worktree 裡跑,拿到 repo 的隔離副本。該 worktree 預設從你的 default branch 切出(而非父 session 的 HEAD)。若子代理沒有產生任何變更,worktree 會自動清理。這對「生產環境預設只查、要動就先隔離」的習慣很適用:子代理的檔案異動寫到拋棄式副本,不直接碰你的工作目錄。

**使用情境範例**
你想讓子代理試一個大膽的重構,但絕不能弄髒目前的 checkout。設 isolation: worktree,它在獨立 worktree 裡放手改;你檢視成果後再決定要不要合回來。要是它最後沒改任何東西,那個暫時 worktree 會自動消失,不留垃圾。

---

## 為子代理定義 hooks(frontmatter 與 settings.json 兩處)

**指令怎麼下(範例)**
```
# 1. 子代理 frontmatter:只在這個子代理活躍時生效,結束即清理
---
name: code-reviewer
description: Review code changes with automatic linting
hooks:
  PreToolUse:
    - matcher: "Bash"
      hooks:
        - type: command
          command: "./scripts/validate-command.ps1"
          shell: powershell        # Windows 上用 PowerShell 寫 hook 腳本
  PostToolUse:
    - matcher: "Edit|Write"
      hooks:
        - type: command
          command: "./scripts/run-linter.ps1"
          shell: powershell
---

# 2. settings.json:在主 session 回應子代理生命週期事件
{
  "hooks": {
    "SubagentStart": [
      { "matcher": "db-agent", "hooks": [ { "type": "command", "command": "./scripts/setup-db-connection.ps1", "shell": "powershell" } ] }
    ],
    "SubagentStop": [
      { "hooks": [ { "type": "command", "command": "./scripts/cleanup-db-connection.ps1", "shell": "powershell" } ] }
    ]
  }
}
```

**使用情境大綱**
子代理 hooks 有兩種設法:寫在子代理 frontmatter 的 hook 只在該子代理活躍時跑,常用事件是 PreToolUse(用工具前)、PostToolUse(用工具後)、Stop(子代理結束時,執行階段會自動轉成 SubagentStop 事件)。寫在 settings.json 的 hook 則回應主 session 的子代理生命週期:SubagentStart(子代理開始)與 SubagentStop(子代理完成),兩者都能用 matcher 鎖定特定 agent type 名稱。注意 plugin 子代理不支援 frontmatter 的 hooks 欄位。

**使用情境範例**
你的 db-reader 子代理只准跑 SELECT。在它的 frontmatter 掛 PreToolUse hook(matcher: Bash),用 PowerShell 腳本擋掉 INSERT/UPDATE/DELETE,exit code 2 即阻止執行並把錯誤回給 Claude;再掛 PostToolUse(matcher: Edit|Write)跑 linter。另外在 settings.json 設 SubagentStart 為 db-agent 開連線、SubagentStop 收尾關連線,確保每次委派都自動建立與釋放資源。

---

## 用 --agents CLI 旗標臨時定義子代理(PowerShell)

**指令怎麼下(範例)**
```
# Windows PowerShell:用單引號 here-string,結尾 '@ 必須頂格在第 0 欄
claude --agents @'
{
  "code-reviewer": {
    "description": "Expert code reviewer. Use proactively after code changes.",
    "prompt": "You are a senior code reviewer. Focus on code quality, security, and best practices.",
    "tools": ["Read", "Grep", "Glob", "Bash"],
    "model": "sonnet"
  },
  "debugger": {
    "description": "Debugging specialist for errors and test failures.",
    "prompt": "You are an expert debugger. Analyze errors, identify root causes, and provide fixes."
  }
}
'@
```

**使用情境大綱**
用 --agents 傳 JSON 在啟動時臨時定義一或多個子代理,只存活於該 session、不落地存檔,適合快速測試或自動化腳本。

**使用情境範例**
你想試一個新的審查子代理設定,但還不確定要不要長期保留,不想先建檔。啟動 Claude Code 時用 PowerShell here-string 把 JSON 餵給 --agents,當場就有 code-reviewer 和 debugger 兩個子代理可用;關掉 session 就消失,不留垃圾檔。JSON 支援與檔案版相同的 frontmatter 欄位(description、prompt、tools、model 等)。

---

## 自然語言指名呼叫某個子代理

**指令怎麼下(範例)**
```
# 沒有特殊語法,直接在 prompt 裡點名子代理,Claude 自行決定是否委派:
Use the test-runner subagent to fix failing tests
Have the code-reviewer subagent look at my recent changes
```

**使用情境大綱**
在一般輸入裡直接講出子代理名稱,Claude 通常會委派給它,但最終是否委派由 Claude 判斷。

**使用情境範例**
你剛改完一段連線邏輯,想叫剛建好的 code-reviewer 來看。直接打「Have the code-reviewer subagent look at my recent changes」即可,不需任何符號。這是三種指名方式中最輕量的,適合一次性建議。

---

## 用 @-mention 強制指定子代理執行

**指令怎麼下(範例)**
```
# 打 @ 從 typeahead 挑子代理,保證指定的那個會跑:
@"code-reviewer (agent)" look at the auth changes

# 也可手動輸入,不用選單:
# 本機子代理:
@agent-code-reviewer 看一下 auth 相關改動
# plugin 子代理用 scoped 名稱:
@agent-my-plugin:code-reviewer 檢查安全性
```

**使用情境大綱**
用 @-mention 點名子代理,保證該子代理被叫用(而非交給 Claude 自由選擇);選單挑或手打 @agent-<name> 皆可。

**使用情境範例**
當自然語言提示 Claude 有時會自己選別的代理,而你這次非要 code-reviewer 不可。打 @ 從 typeahead 選 code-reviewer,或直接手打 @agent-code-reviewer,就能鎖定它執行這一個任務。注意 @-mention 只決定「叫哪個子代理」,實際任務 prompt 仍由 Claude 依你整段話撰寫。

---

## 用 --agent 讓整個 session 變成某子代理

**指令怎麼下(範例)**
```
# 啟動時讓主執行緒直接套用該子代理的 system prompt、工具限制與模型:
claude --agent code-reviewer

# 內建子代理也行:
claude --agent general-purpose

# 設成專案預設(.claude/settings.json):
{
  "agent": "code-reviewer"
}
# 註:CLI 旗標會覆蓋 settings 設定;選擇會在 resume session 時保留
```

**使用情境大綱**
用 --agent 旗標讓整個 session 的主執行緒以該子代理身分運作:它的 system prompt 取代預設 Claude Code system prompt,工具與模型也照它的定義。

**使用情境範例**
你想開一個專門做程式審查的工作階段,整場都用 code-reviewer 的人設與唯讀工具。啟動 claude --agent code-reviewer,標題列會顯示 @code-reviewer 確認生效;CLAUDE.md 與專案記憶仍正常載入。若希望某專案每次都這樣,就在 .claude/settings.json 設 "agent": "code-reviewer"。

---

## 停用特定子代理(permissions.deny / --disallowedTools)

**指令怎麼下(範例)**
```
# settings.json 用 Agent(名稱) 格式擋掉某個內建或自訂子代理:
{
  "permissions": {
    "deny": ["Agent(Explore)", "Agent(my-custom-agent)"]
  }
}

# 或用 CLI 旗標:
claude --disallowedTools "Agent(Explore)"

# 完全禁止委派任何子代理 → 直接 deny Agent 工具本身:
# "deny": ["Agent"]
```

**使用情境大綱**
把 Agent(子代理名) 加進 permissions.deny,或用 --disallowedTools,即可阻止 Claude 使用特定子代理;deny Agent 本身則禁止所有委派。

**使用情境範例**
某個自動化腳本你不希望 Claude 偷偷把工作丟給 Explore(例如想完全掌控每一步、或避免額外 Haiku 呼叫)。在 settings.json 的 permissions.deny 加 "Agent(Explore)",或啟動時帶 --disallowedTools "Agent(Explore)"。同理可擋自訂代理。

---

## 用 /fork 分叉目前對話(繼承完整上下文的子代理)

**指令怎麼下(範例)**
```
# 在對話中輸入 /fork 加一句指令,分叉出一個繼承整段對話的背景子代理:
/fork draft unit tests for the parser changes so far

# 需要 v2.1.117+;v2.1.161 起 /fork 預設啟用。
# 想強制開/關 fork 模式用環境變數(PowerShell):
$env:CLAUDE_CODE_FORK_SUBAGENT = "1"   # 開啟
$env:CLAUDE_CODE_FORK_SUBAGENT = "0"   # 關閉
```

**使用情境大綱**
fork 是繼承整段對話歷史(system prompt、工具、模型、訊息)的子代理,免得重講背景;它的工具呼叫不會污染主對話,只回傳最終結果,且在背景執行。

**使用情境範例**
你正在主對話實作 parser 改動,想順手叫人幫你寫單元測試,但又不想中斷手邊工作、也懶得把前因後果再對新子代理講一遍。輸入 /fork draft unit tests for the parser changes so far,fork 在下方面板背景跑,沿用你目前所有脈絡與 prompt cache(比起全新子代理更便宜),寫完把結果丟回主對話。fork 不能再 fork。

---

## 指定子代理使用的模型(model 欄位)

**指令怎麼下(範例)**
```
# 在 frontmatter 設 model,可用 alias 或完整 model ID 或 inherit:
---
name: data-scientist
description: Data analysis expert for SQL and BigQuery
tools: Bash, Read, Write
model: sonnet
---

# 可選值:sonnet / opus / haiku / fable / 完整ID(如 claude-opus-4-8)/ inherit
# 省略時預設 inherit(同主對話模型)

# 用環境變數覆蓋所有子代理模型(優先序最高,PowerShell):
$env:CLAUDE_CODE_SUBAGENT_MODEL = "haiku"
```

**使用情境大綱**
用 model 欄位決定子代理跑哪個模型,可填 alias、完整 ID 或 inherit;省略預設 inherit。解析優先序:環境變數 > 單次呼叫參數 > frontmatter > 主對話模型。

**使用情境範例**
你有個高頻、低複雜度的探索型子代理,想壓成本就在 frontmatter 設 model: haiku;另一個負責複雜分析的設 model: sonnet。若臨時想把全部子代理都降到 haiku 跑批次省錢,啟動前在 PowerShell 設 $env:CLAUDE_CODE_SUBAGENT_MODEL = "haiku",它會蓋過所有 frontmatter 設定。

---

## 巢狀子代理(子代理再開子代理)

**指令怎麼下(範例)**
```
# 主執行緒身分(--agent)用 Agent(...) 限定能開哪些子代理:
---
name: coordinator
description: Coordinates work across specialized agents
tools: Agent(worker, researcher), Read, Bash
---

# Agent 不帶括號 = 不限,可開任何子代理:
# tools: Agent, Read, Bash

# tools 完全省略 Agent = 不能生任何子代理
```

**使用情境大綱**
自 Claude Code v2.1.172 起,子代理可以再生自己的子代理,適合一個委派任務又拆成多個平行子任務(例如 reviewer 對每個發現各派一個 verifier),中間輸出都不會回到主對話,只有最上層子代理的摘要回來。深度上限固定為 5(不可調),深度 5 的子代理拿不到 Agent 工具、無法再往下生。控管語法:Agent(worker, researcher) 是白名單,只准生這兩種;Agent 不帶括號等於不限;tools 裡完全省略 Agent 則不能生任何子代理(或把 Agent 加進 disallowedTools)。注意 Agent(類型清單) 的白名單只對「以 --agent 當主執行緒」的 agent 生效;在一般子代理定義裡,列 Agent 可讓它生巢狀子代理,但括號內的類型清單會被忽略。

**使用情境範例**
你派一個 reviewer 子代理審大型 PR,它找出十個問題後,想對每個問題各派一個 verifier 去查證。讓 reviewer 的 tools 含 Agent,它就能平行生出多個 verifier 子代理;那些查證過程的雜訊全留在子代理層,只有 reviewer 整理好的最終結論回到你的主對話。下方子代理面板會顯示整棵樹與每列的後代數 (+N)。

---

## 續跑子代理(resume:接續未完成的工作)

**指令怎麼下(範例)**
```
# 沒有特殊指令,直接請 Claude 接續先前那個子代理:
Use the code-reviewer subagent to review the authentication module
（子代理完成）

Continue that code review and now analyze the authorization logic
（Claude 帶著前次完整脈絡 resume 同一個子代理)
```

**使用情境大綱**
每次叫用子代理預設都是全新實例、context 從零開始;若要接續而非重來,就請 Claude 續跑。被 resume 的子代理保留完整對話歷史(所有先前工具呼叫、結果與推理),從上次停的地方接著做。機制上:子代理完成時 Claude 會拿到一個 agent ID,Claude 用 SendMessage 工具(to 填該 agent ID 或名稱)即可續跑;停掉的子代理收到 SendMessage 會在背景自動 resume,不需重新 Agent 叫用。注意內建 Explore 與 Plan 是一次性、不回傳 agent ID,所以不能 resume;要能接續就用 general-purpose 或自訂子代理。

**使用情境範例**
你先請 general-purpose 子代理調查連線模組,看完回報後才想到還要它順便分析授權邏輯。不必把背景重講一遍,直接說「接續剛剛那個調查,現在分析授權邏輯」,Claude 用 SendMessage 帶著它先前的全部脈絡 resume,它接著做而不是從頭摸索。換成 Explore 就沒這待遇:它不回 agent ID,只能重開一個新的。

---

## 前景或背景執行子代理(background 欄位 / Ctrl+B)

**指令怎麼下(範例)**
```
# 1. frontmatter 讓某子代理一律背景跑:
---
name: long-runner
description: Long-running background worker
background: true
---

# 2. 對話中請 Claude「在背景跑這個」,或對執行中的任務按 Ctrl+B 轉背景

# 3. 完全停用背景任務功能(PowerShell):
$env:CLAUDE_CODE_DISABLE_BACKGROUND_TASKS = "1"
```

**使用情境大綱**
子代理可前景(阻塞)或背景(並行)執行。前景子代理會擋住主對話直到完成,權限提示直接傳給你。背景子代理則在你繼續工作的同時並行跑;碰到需要權限的工具呼叫時,提示會浮現在主 session 並標明是哪個子代理在問(核准放行,按 Esc 否決那一個工具呼叫但不中止子代理)。Claude 會自行決定前景或背景,你也可以請它「在背景跑」、或對執行中的任務按 Ctrl+B 轉背景。要完全關掉背景任務功能,設環境變數 CLAUDE_CODE_DISABLE_BACKGROUND_TASKS=1。

**使用情境範例**
你要子代理跑一份冗長的批次分析,但不想枯等。在它的 frontmatter 設 background: true,或啟動後按 Ctrl+B 把它丟到背景,你就能一邊處理別的事;它需要權限時提示會跳到主 session 讓你決定。反過來,若某個自動化腳本你希望每一步都同步、可控,就設 $env:CLAUDE_CODE_DISABLE_BACKGROUND_TASKS = "1" 把背景功能整個關掉。
