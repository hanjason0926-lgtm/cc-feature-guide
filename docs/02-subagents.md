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
子代理就是帶 YAML frontmatter 的 Markdown 檔,只有 name 與 description 必填;放 .claude/agents/(專案,優先序高)或 ~/.claude/agents/(個人)。

**使用情境範例**
你的團隊維運 MSSQL,想把「唯讀 SQL 查詢驗證員」標準化並進版控。在 repo 的 .claude/agents/db-reader.md 手寫一個檔,frontmatter 設 tools: Bash 並掛 PreToolUse hook 擋掉 INSERT/UPDATE/DELETE,內文寫清楚「只能跑 SELECT」。check-in 後同事 pull 下來就有同一個子代理,符合你生產 DB 預設只查的原則。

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
你要一個只做調查、絕對不能改到生產設定檔的子代理。在 frontmatter 設 tools: Read, Grep, Glob, Bash,它就無法 Write/Edit 也碰不到 MCP 工具;再把 permissionMode 設成 plan,整個就是唯讀探索模式,跑到生產環境也安全。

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
