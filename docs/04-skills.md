# Skills 技能

## 每個 session 內建的 bundled skills

**指令怎麼下(範例)**
```
# 每個 session 預設就有這幾個內建技能,直接打斜線就能用:
/code-review
/batch
/debug
/loop
/claude-api

# 另外三個「跑起來、驗證 app」的內建技能需要 Claude Code v2.1.145 以上:
/run                 # 啟動並操作你的 app,實際看到改動生效
/verify              # build 並執行 app,確認改動真的有效,不退回只跑測試
/run-skill-generator # 教 /run 與 /verify 如何 build 與啟動你的專案

# 想全部關掉內建技能,在 settings 設:
# { "disableBundledSkills": true }
```

**使用情境大綱**
Claude Code 內建一組 bundled skills,每個 session 預設都在,除非用 disableBundledSkills 設定關閉。它們和一般技能用法相同(打 / 加技能名)。與多數直接執行固定邏輯的內建指令不同,bundled skills 是 prompt-based:給 Claude 詳細指示,讓它用自己的工具來編排工作。/run、/verify、/run-skill-generator 三者需 v2.1.145 以上;/run 與 /verify 免設定就能用(自動從專案型態、README、package.json、Makefile 推斷啟動方式),/run-skill-generator 則把跑起來的步驟記成專案技能(放在 .claude/skills/run-<name>/),之後不必每次重新摸索。

**使用情境範例**
你改完一段程式想確認真的有效。先打 /verify,它會 build 並跑你的 app,而不是只看單元測試是否綠燈;若是需要資料庫、env 檔或多步 build 的專案,先跑一次 /run-skill-generator 把安裝指令、環境變數、啟動腳本記成 run-<name> 技能 commit 進 repo,之後團隊裡任何 agent 跑 /run、/verify 都照同一份食譜。若你的環境完全不想要這些內建技能(例如有自家同名流程),就在 settings 設 disableBundledSkills: true 一次關掉。

---

## 用 /<skill-name> 直接觸發技能

**指令怎麼下(範例)**
```
# 在 Claude Code 對話框輸入斜線加上技能目錄名稱
/summarize-changes

# 也可以讓 Claude 依 description 自動判斷觸發,不必打斜線指令:
# 直接用自然語言提問即可
我改了哪些東西?

# 巢狀(monorepo)技能若名稱衝突,要用目錄限定名:
/apps/web:deploy

# 外掛(plugin)提供的技能用 plugin 名稱前綴:
/skill-creator:skill-creator
```

**使用情境大綱**
技能有兩種觸發方式:打 /<技能名> 手動觸發,或由 Claude 依 description 自動載入。指令名稱來自技能所在目錄名,不是 frontmatter 的 name。

**使用情境範例**
你寫了一個 summarize-changes 技能放在 ~/.claude/skills/summarize-changes/。改完一支 stored procedure 後,直接在對話框打 /summarize-changes,Claude 會把 git diff 撈進來,給你兩三點變更摘要並標出風險(例如硬編碼連線字串、缺少 error handling)。若你只是隨口問「我這次改了什麼?」,Claude 也會因為描述吻合而自動載入同一個技能。

---

## 建立第一個技能(SKILL.md + frontmatter)

**指令怎麼下(範例)**
```
# Windows PowerShell:建立個人技能目錄(跨所有專案可用)
New-Item -ItemType Directory -Force "$env:USERPROFILE\.claude\skills\summarize-changes"

# 然後用編輯器建立 SKILL.md,內容格式如下(--- 之間是 YAML frontmatter):
# ---
# description: Summarizes uncommitted changes and flags anything risky. Use when the user asks what changed or wants a commit message.
# ---
#
# ## Current changes
#
# !`git diff HEAD`
#
# ## Instructions
#
# Summarize the changes above in two or three bullet points, then list any risks.
```

**使用情境大綱**
每個技能是一個目錄,內含必備的 SKILL.md。檔案分兩部分:--- 之間的 YAML frontmatter(告訴 Claude 何時用),以及下面的 markdown 指令本體(技能執行時 Claude 要照做的內容)。

**使用情境範例**
你常常手動貼「幫我看 diff 並挑出風險」這段話。把它沉澱成 ~/.claude/skills/summarize-changes/SKILL.md,frontmatter 寫好 description,本體用 !`git diff HEAD` 把當下 diff 動態注入。之後任何專案都能用 /summarize-changes 重複套用,不必再貼一次。description 只在被用到時才載入完整本體,平常幾乎不佔 token。

---

## 技能存放位置與優先順序(.claude/skills/ 結構)

**指令怎麼下(範例)**
```
# 個人技能(所有專案都能用):
$env:USERPROFILE\.claude\skills\<skill-name>\SKILL.md

# 專案技能(只在這個專案,建議 commit 進 git 分享給同事):
<專案根目錄>\.claude\skills\<skill-name>\SKILL.md

# 一個技能目錄的完整結構範例:
# my-skill/
#   SKILL.md          (必備:主要指令)
#   reference.md      (選用:詳細參考,需要時才載入)
#   examples\sample.md(選用:範例輸出)
#   scripts\helper.py (選用:Claude 可執行的腳本)
```

**使用情境大綱**
技能依存放位置決定誰能用:Enterprise / Personal(~/.claude/skills) / Project(.claude/skills) / Plugin。同名時 enterprise 蓋過 personal、personal 蓋過 project,任一層級也會蓋過 bundled 內建技能。

**使用情境範例**
你的團隊有一套固定的 MSSQL 上線檢查清單。把它放在專案的 .claude\skills\db-deploy-check\SKILL.md 並 commit 進 repo,同事 clone 下來打 /db-deploy-check 就有一樣的流程。你個人慣用的 /summarize-changes 則放在 ~/.claude/skills,跨所有專案都能用,兩者互不衝突。

---

## custom commands 已併入 skills(.claude/commands/ 與 .claude/skills/ 等價)

**指令怎麼下(範例)**
```
# 以下兩種寫法都會建立同一個 /deploy 指令,行為相同:

# 1) 舊式 custom command(單一檔案):
#    .claude/commands/deploy.md
#    ---
#    description: Deploy the application to production
#    disable-model-invocation: true
#    ---
#    Deploy the application:
#    1. Run the test suite
#    2. Build and push

# 2) 新式 skill(一個目錄含 SKILL.md):
#    .claude/skills/deploy/SKILL.md   (內容、frontmatter 同上)

# 呼叫方式都一樣:
/deploy
```

**使用情境大綱**
custom commands 已併入 skills:.claude/commands/deploy.md 與 .claude/skills/deploy/SKILL.md 都會建立 /deploy 且行為相同。你既有的 .claude/commands/ 檔案仍然可用,且支援相同的 frontmatter。差別在於 skill 多了選用功能:可放 supporting files 的目錄、能控制由你或 Claude 觸發、以及讓 Claude 在相關時自動載入。command 檔的指令名取自去副檔名的檔名(deploy.md 對應 /deploy)。同名衝突時 skill 優先。

**使用情境範例**
你 repo 裡早就有一個 .claude/commands/deploy.md,團隊用 /deploy 上線多年,升級後它照常運作,不必改寫。某天你想讓這個流程帶 supporting files 與更精準的自動觸發,就把它搬成 .claude/skills/deploy/SKILL.md(frontmatter 照舊)。若兩者一時並存、名字都叫 deploy,Claude Code 會以 skill 版本為準,讓你能漸進遷移而不必一次刪光舊檔。

---

## 用 skill-creator 建立、評測與優化技能

**指令怎麼下(範例)**
```
# 從官方 marketplace 安裝 skill-creator 外掛:
/plugin install skill-creator@claude-plugins-official

# 若找不到,先更新或新增 marketplace 再重試:
/plugin marketplace update claude-plugins-official
/plugin marketplace add anthropics/claude-plugins-official

# 安裝後重新載入外掛讓技能在當前 session 生效:
/reload-plugins

# 然後用自然語言請 Claude 評測既有技能:
evaluate my summarize-changes skill with skill-creator
```

**使用情境大綱**
skill-creator 是官方外掛,協助從零建立技能,也能跑 eval:用 subagent 隔離跑測試案例、評分、產出 benchmark(有技能 vs 無技能的 pass rate、token、時間),並做兩版本 A/B 盲測與 description 調校。

**使用情境範例**
你寫好 db-deploy-check 後不確定它是否真的有效。安裝 skill-creator,跟 Claude 說「evaluate my db-deploy-check skill with skill-creator」。它幫你把測試 prompt 與預期行為寫進 skill 目錄的 evals/evals.json,每個案例開一個乾淨 context 的 subagent 跑,grading.json 記下 pass/fail 與證據,benchmark.json 比較加技能後 pass rate 提升多少、多花多少 token,最後開一份 HTML 報告讓你逐筆檢視。

---

## Skills 與 subagent 的差異與整合

**指令怎麼下(範例)**
```
# 方向一:讓技能在隔離的 subagent context 中執行(forked)。
# frontmatter 加 context: fork,並用 agent 指定要用哪種 subagent:
# ---
# name: deep-research
# description: Research a topic thoroughly
# context: fork
# agent: Explore
# ---
# Research $ARGUMENTS thoroughly:
# 1. Find relevant files using Glob and Grep
# 2. Summarize findings with specific file references

# 方向二:自訂 subagent 反過來預載技能當參考資料(在 subagent 的 skills 欄位設定)。
```

**使用情境大綱**
Skill 是一段可被你或 Claude 觸發的指令/知識,預設在主對話 inline 執行;subagent 是有獨立 context、獨立 system prompt 與工具權限的代理。兩者可整合:技能加 context: fork 即可丟到 subagent 隔離執行,結果摘要回主對話。

**使用情境範例**
你想研究一個陌生 repo 的權限模型,但不想讓一堆搜尋結果灌爆主對話。寫一個 deep-research 技能,frontmatter 設 context: fork、agent: Explore。打 /deep-research 權限模型 後,SKILL.md 內容變成 subagent 的任務 prompt,Explore agent 用唯讀工具在自己的 context 裡搜尋分析,只把結論摘要帶回你的主對話,主 context 維持乾淨。注意:Explore/Plan 會跳過 CLAUDE.md 以保持輕量。

---

## 控制誰能觸發技能(disable-model-invocation / user-invocable)

**指令怎麼下(範例)**
```
# 只有「你」能手動觸發,Claude 不會自動跑(適合有副作用的流程):
# ---
# name: deploy
# description: Deploy the application to production
# disable-model-invocation: true
# ---
# Deploy $ARGUMENTS to production:
# 1. Run the test suite
# 2. Build and push

# 只有「Claude」能用,從 / 選單隱藏(適合背景知識):
# ---
# name: legacy-system-context
# user-invocable: false
# ---
```

**使用情境大綱**
預設你和 Claude 都能觸發技能。disable-model-invocation: true 讓只有你能手動觸發(Claude 不會自動跑,且不進它的 context);user-invocable: false 則從 / 選單隱藏、只給 Claude 當背景知識用。

**使用情境範例**
你有一個 /deploy-prod 技能會真的把版本推上生產。你絕不希望 Claude 看程式碼「覺得可以上了」就自己跑,所以 frontmatter 設 disable-model-invocation: true,只有你親手打 /deploy-prod 才會動。另一方面,一份解釋舊系統怎麼運作的 legacy-mssql-context 設 user-invocable: false,Claude 需要時自動參考,但同事不會在選單看到它、也不會誤觸。

---

## 技能傳參數($ARGUMENTS 與位置參數)

**指令怎麼下(範例)**
```
# 全部參數:用 $ARGUMENTS
# ---
# name: fix-issue
# description: Fix a GitHub issue
# disable-model-invocation: true
# ---
# Fix GitHub issue $ARGUMENTS following our coding standards.

# 呼叫:
/fix-issue 123

# 依位置取單一參數:$ARGUMENTS[0] 或簡寫 $0、$1、$2
# Migrate the $0 component from $1 to $2.
# 呼叫(多字詞用引號包成單一參數):
/migrate-component SearchBar React Vue
```

**使用情境大綱**
你和 Claude 都能在觸發技能時帶參數。$ARGUMENTS 取全部;$ARGUMENTS[N] 或簡寫 $N 依 0-based 位置取單一參數;多字詞要用引號包起來才算一個參數。

**使用情境範例**
你建立 /fix-issue 技能,本體寫「Fix GitHub issue $ARGUMENTS following our coding standards」。打 /fix-issue 123,Claude 收到的就是「Fix GitHub issue 123...」並照步驟讀 issue、實作、寫測試、建 commit。若是 /migrate-component SearchBar React Vue,則 $0=SearchBar、$1=React、$2=Vue,技能據此把元件從 React 搬到 Vue。

---

## 具名參數(frontmatter arguments + $name 與 argument-hint)

**指令怎麼下(範例)**
```
# 在 frontmatter 用 arguments 宣告具名位置參數,本體就能用 $name 取用。
# Names map to positions in order:arguments:[issue, branch] → $issue=第一個、$branch=第二個
# ---
# name: fix-issue
# description: Fix a GitHub issue on a branch
# argument-hint: [issue] [branch]
# arguments: [issue, branch]
# ---
# Fix issue #$issue on branch $branch following our coding standards.

# 呼叫(順序對應宣告順序):
/fix-issue 123 hotfix/login

# arguments 也接受空白分隔字串:
# arguments: issue branch
```

**使用情境大綱**
arguments frontmatter 宣告具名位置參數,本體用 $name 取代,名稱依宣告順序對應參數位置(arguments:[issue, branch] 時 $issue 展開為第一個參數、$branch 為第二個)。可寫成 YAML list 或空白分隔字串。另有 argument-hint 欄位:在 autocomplete 時提示預期參數(例如 [issue-number] 或 [filename] [format]),純粹是輸入提示,不影響取值。多字詞參數仍要用引號包成單一參數。

**使用情境範例**
你把 /fix-issue 改成具名版:frontmatter 設 argument-hint: [issue] [branch]、arguments: [issue, branch],本體寫「Fix issue #$issue on branch $branch」。打 /fix-issue 時編輯器會用 argument-hint 提示你該補哪兩個參數;送出 /fix-issue 123 hotfix/login 後 $issue=123、$branch=hotfix/login,比起靠 $0/$1 記位置更不容易搞錯順序。

---

## 用 paths 限定技能只在處理特定檔案時自動載入

**指令怎麼下(範例)**
```
# paths 用 glob 限定:只有當 Claude 在處理「符合這些路徑」的檔案時才自動載入。
# ---
# name: sql-conventions
# description: SQL style and review rules for this project
# paths: ["**/*.sql", "db/**"]
# ---
# When editing SQL files in this project:
# - 一律用具名約束、避免 SELECT *
# - migration 要可回滾

# paths 也接受逗號分隔字串:
# paths: src/**/*.ts, packages/**/*.tsx
```

**使用情境大綱**
paths frontmatter 用 glob pattern 限定技能何時被自動觸發:設定後,Claude 只在處理符合這些 pattern 的檔案時才會自動載入該技能。可寫成逗號分隔字串或 YAML list,格式與 path-specific rules 相同。手動打 /<技能名> 不受此限。

**使用情境範例**
你的 repo 同時有前端 TypeScript 與一堆 .sql migration。你寫了一份只跟 SQL 有關的 sql-conventions 技能,但不希望 Claude 在改 React 元件時也把它拉進 context。frontmatter 設 paths: ["**/*.sql", "db/**"],之後只有當 Claude 真的在動 .sql 或 db/ 底下的檔案時才自動載入這份規則,改前端時保持 context 乾淨。

---

## 技能啟用時切換 model 與 effort

**指令怎麼下(範例)**
```
# model:技能啟用時改用指定模型,只在「當前回合」有效,不寫進 settings,下一個 prompt 恢復 session 模型。
# 接受與 /model 相同的值,或用 inherit 維持目前模型。
# ---
# name: deep-refactor
# description: Large multi-file refactor
# model: opus
# effort: high
# ---
# Refactor $ARGUMENTS carefully across all affected files.

# effort 可選:low / medium / high / xhigh / max(實際可用等級依模型而定),預設沿用 session。
```

**使用情境大綱**
model 欄位:技能啟用時切換模型,override 只在當前回合有效、不會存進 settings,下一個 prompt 會回到 session 模型;接受與 /model 相同的值,或 inherit 維持目前模型(若該值被組織的 availableModels 允許清單排除則不採用,session 保持原模型)。effort 欄位:技能啟用時的思考強度,override session 設定,選項為 low / medium / high / xhigh / max,實際可用等級依模型而定,預設沿用 session。

**使用情境範例**
你有一個 /deep-refactor 技能要跨多檔大改,平常 session 跑較快的模型就好,但這個流程你想臨時拉高品質。frontmatter 設 model: opus、effort: high,打 /deep-refactor 那一回合就用 opus 加高 effort 跑;回合結束、你下一句話又回到原本的 session 模型與 effort,不必手動切回去,也不會污染設定檔。

---

## 動態注入即時 context(!`command` 與 ```! 區塊)

**指令怎麼下(範例)**
```
# 行內形式:! 必須在行首或空白後,執行 shell 指令並把輸出取代該行
# ## Current changes
# !`git diff HEAD`

# 多行指令用 ```! 圍籬區塊:
# ## Environment
# ```!
# node --version
# npm --version
# git status --short
# ```

# Windows 上要讓行內指令走 PowerShell,frontmatter 設 shell 並開環境變數:
# frontmatter: shell: powershell
$env:CLAUDE_CODE_USE_POWERSHELL_TOOL = "1"
```

**使用情境大綱**
!`<command>` 語法在技能內容送進 Claude「之前」就先執行 shell 指令,把輸出取代占位符,所以 Claude 收到的是實際資料而非指令本身。這是前處理,不是 Claude 自己跑的。

**使用情境範例**
你的 /pr-summary 技能用 !`gh pr diff`、!`gh pr view --comments` 把 PR 的 diff 與留言在送給 Claude 前就抓好內嵌進 prompt,Claude 拿到的是完整 PR 資料直接做摘要。在你的 Windows + PowerShell 環境,若指令需要走 PowerShell,記得 frontmatter 設 shell: powershell 並設定 $env:CLAUDE_CODE_USE_POWERSHELL_TOOL = "1"。

---

## 用 disableSkillShellExecution 關閉技能內的 !command 執行

**指令怎麼下(範例)**
```
# 在 settings 設定關閉「技能與 custom commands 內的 !command 前處理執行」:
# { "disableSkillShellExecution": true }

# 關閉後,每個 !`command` / ```! 區塊不會被執行,而是被取代成:
# [shell command execution disabled by policy]
```

**使用情境大綱**
disableSkillShellExecution 設定為 true 後,會關閉來自 user、project、plugin 或 additional-directory 來源的技能與 custom commands 內的 !`command` 前處理執行;每個指令不會被執行,而是被替換成 [shell command execution disabled by policy]。bundled 與 managed 技能不受影響。這個設定最適合放在 managed settings,讓使用者無法自行覆寫。

**使用情境範例**
公司政策不允許隨手 clone 的 repo 內藏的技能在你電腦上自動跑 shell 指令。IT 在 managed settings 設 disableSkillShellExecution: true,之後任何專案技能裡的 !`...` 都不會執行,只會原地留下「disabled by policy」字樣,既擋掉夾帶的危險指令,使用者也無法在自己的 settings 把它打開。官方提供的 bundled 與 managed 技能則照常運作。

---

## 為技能預先核准工具(allowed-tools / disallowed-tools)

**指令怎麼下(範例)**
```
# allowed-tools:技能啟用期間,這些工具免逐次詢問權限
# ---
# name: commit
# description: Stage and commit the current changes
# disable-model-invocation: true
# allowed-tools: Bash(git add *) Bash(git commit *) Bash(git status *)
# ---

# disallowed-tools:技能啟用期間從工具池移除指定工具(下一則訊息後解除)
# ---
# disallowed-tools: AskUserQuestion
# ---
```

**使用情境大綱**
allowed-tools 在技能啟用時授權清單內工具免逐次核准(不限制其他工具,仍受權限設定管轄);disallowed-tools 則在技能啟用期間把指定工具移出可用池,送出下一則訊息後解除。專案技能需先接受 workspace 信任對話框才生效。

**使用情境範例**
你建立 /commit 技能,frontmatter 設 allowed-tools: Bash(git add *) Bash(git commit *) Bash(git status *)。之後打 /commit,Claude 跑這些 git 指令時不會每一步都跳出來問你要不要允許,流程一氣呵成。但因為這是專案技能,同事 clone 後第一次要先通過 workspace 信任對話框,提醒大家信任 repo 前先審一下技能授權範圍。

---

## frontmatter hooks 欄位(綁定技能生命週期的掛勾)

**指令怎麼下(範例)**
```
# 在技能 SKILL.md 的 frontmatter 加 hooks 欄位,掛勾只在此技能啟用期間生效:
# ---
# name: deploy
# description: Deploy the app
# hooks:
#   PreToolUse:
#     - matcher: Bash
#       hooks:
#         - type: command
#           command: ./.claude/hooks/guard.ps1
# ---
# 設定格式與 settings.json 的 hooks 相同,詳見 05-hooks.md 與官方 hooks 文件
```

**使用情境大綱**
官方 frontmatter 支援 hooks 欄位,可把掛勾的生命週期綁定到「這個技能」:技能啟用時掛勾生效、結束就解除,不必寫進全域 settings.json。格式與一般 hooks 相同。

**使用情境範例**
你有個 /deploy 技能,只想在它執行期間擋掉危險的 Bash。把 PreToolUse 掛勾直接寫進該技能 frontmatter 的 hooks 欄位,平時不影響其他工作,一觸發 /deploy 才套用這層防護。

---

## 從設定覆寫技能可見度(skillOverrides)

**指令怎麼下(範例)**
```
# 在 .claude/settings.local.json 設定每個技能的可見度狀態:
# {
#   "skillOverrides": {
#     "legacy-context": "name-only",
#     "deploy": "off"
#   }
# }
# 四種狀態:on / name-only / user-invocable-only / off

# 更方便的做法:用 /skills 選單,反白技能後按 Space 循環狀態、Enter 存檔
/skills
```

**使用情境大綱**
skillOverrides 設定讓你從 settings 控制技能可見度,不必改技能本身的 SKILL.md(適合 repo 內共用或 MCP 提供、你不想動的技能)。/skills 選單會幫你寫入 .claude/settings.local.json。

**使用情境範例**
專案 repo 裡有同事 commit 的一堆技能,其中 legacy-context 你只想留個名字不要佔 description 預算、deploy 你想完全關掉。你不去改別人的 SKILL.md,而是打開 /skills 選單反白它們按 Space 切到 name-only / off 再 Enter。Claude Code 把設定寫進 .claude/settings.local.json,只影響你本機。

---

## 限制 Claude 的技能存取(權限規則)

**指令怎麼下(範例)**
```
# 在 /permissions 完全停用所有技能(deny 規則加入):
Skill

# 只允許特定技能:
Skill(commit)
Skill(review-pr *)

# 拒絕特定技能:
Skill(deploy *)

# 語法:Skill(name) 精確比對;Skill(name *) 前綴比對任意參數
```

**使用情境大綱**
可透過權限規則控制 Claude 能自動觸發哪些技能:在 /permissions deny Skill 可停用全部;Skill(name) 精確比對、Skill(name *) 前綴比對來允許或拒絕特定技能。disable-model-invocation 則把技能整個從 Claude context 移除。

**使用情境範例**
生產環境你想讓 Claude 完全不能自己碰任何上線類技能。在 /permissions 的 deny 規則加 Skill(deploy *) 與 Skill(db-migrate *),這樣即使你不小心問了相關問題,Claude 也不會自動觸發它們;而你信任 Claude 自動使用的 Skill(commit)、Skill(review-pr *) 則放進 allow,讓它在適當時機自行協助。

---

## 技能不觸發 / 觸發過頭的排錯

**指令怎麼下(範例)**
```
# 確認技能有被載入、看可用技能清單:
What skills are available?

# 看 frontmatter YAML 是否解析失敗:
claude --debug

# 看有多少技能描述被截短或丟棄、影響哪些技能:
/doctor

# 觸發過頭時:把 description 寫更精確,或加 disable-model-invocation: true 改為手動觸發
# 描述被截短時:調高預算
$env:SLASH_COMMAND_TOOL_CHAR_BUDGET = "20000"
```

**使用情境大綱**
技能不觸發時:檢查 description 是否含使用者會說的關鍵字、用「What skills are available?」確認載入、必要時 --debug 看 YAML 解析錯誤。技能描述太多被截短時用 /doctor 診斷、調 skillListingBudgetFraction 或 SLASH_COMMAND_TOOL_CHAR_BUDGET。

**使用情境範例**
你問「幫我看這次改了什麼」但 Claude 沒用你的技能。先在對話打「What skills are available?」確認它有載入;沒看到就用 claude --debug 啟動看是不是 frontmatter YAML 寫壞(YAML 壞掉時 /summarize-changes 還能手動跑,但 Claude 沒有 description 可比對)。若是技能太多導致描述被砍,跑 /doctor 看哪些被截短,再用 $env:SLASH_COMMAND_TOOL_CHAR_BUDGET = "20000" 拉高預算。

---

## when_to_use 欄位與 description 字元上限(maxSkillDescriptionChars)

**指令怎麼下(範例)**
```
# when_to_use:補充 Claude 何時該觸發的線索(觸發詞、範例請求),會接在 description 後面。
# ---
# name: summarize-changes
# description: Summarizes uncommitted changes and flags anything risky.
# when_to_use: 當使用者問「我改了什麼」、想要 commit message、或要 review diff 時
# ---

# description + when_to_use 在技能清單中合計上限 1,536 字元,超過會被截斷,所以把最關鍵的使用情境寫在最前面。

# 要調整這個上限,在 settings 設(注意這與整體預算的 skillListingBudgetFraction 不同):
# { "maxSkillDescriptionChars": 2000 }
```

**使用情境大綱**
when_to_use 欄位提供「何時觸發」的額外 context(觸發詞或範例請求),會附加在 description 之後,並一起算進 1,536 字元上限。為了省 context,技能清單中每個項目的 description 與 when_to_use 合計被截斷在 1,536 字元,因此關鍵使用情境要放最前面。這個上限可用 maxSkillDescriptionChars 設定調整;它跟控制整體清單預算的 skillListingBudgetFraction / SLASH_COMMAND_TOOL_CHAR_BUDGET 是不同的旋鈕。

**使用情境範例**
你的 db-deploy-check 技能 description 很長,常被砍到關鍵詞不見、Claude 因此不觸發。你把最重要的「上線前檢查 MSSQL 變更」放到 description 開頭,把一堆觸發詞例句(「要上 prod」「deploy 前檢查」)挪到 when_to_use。若內容真的必要又確定超過 1,536 字元,就在 settings 把 maxSkillDescriptionChars 調高,讓這份技能保留完整描述,而不是去動全域的清單預算。

---

## 技能內容生命週期與 supporting files

**指令怎麼下(範例)**
```
# 在 SKILL.md 引用其他檔案,Claude 需要時才載入,讓主檔保持精簡:
# ## Additional resources
# - For complete API details, see reference.md
# - For usage examples, see examples.md

# 用 ${CLAUDE_SKILL_DIR} 參照技能目錄內的腳本,不受當前工作目錄影響:
# python3 ${CLAUDE_SKILL_DIR}/scripts/visualize.py .

# 建議 SKILL.md 控制在 500 行內,詳細參考挪到分開的檔案
```

**使用情境大綱**
技能被觸發後,渲染後的 SKILL.md 會以單一訊息進入對話並停留整個 session(不會每回合重讀),所以本體要精簡、寫成貫穿任務的常規指令。大型參考資料挪到 supporting files,需要時才載入以省 token。

**使用情境範例**
你做一個 codebase-visualizer 技能,SKILL.md 只放精簡指令與一行 python3 ${CLAUDE_SKILL_DIR}/scripts/visualize.py .,真正幾百行的產 HTML 腳本放在同目錄 scripts/visualize.py。打開任意專案說「Visualize this codebase」,Claude 跑腳本產出 codebase-map.html 並開瀏覽器。把腳本與長參考拆出去,主檔輕量,平常不佔 context,只有腳本被執行(而非被讀進 context)。
