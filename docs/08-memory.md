# 記憶與 CLAUDE.md

## 專案層級 CLAUDE.md(Project instructions)

**指令怎麼下(範例)**
```
# 在專案根目錄建立(PowerShell)
New-Item -ItemType File -Path .\CLAUDE.md

# 或放在 .claude 子目錄
New-Item -ItemType Directory -Force -Path .\.claude
New-Item -ItemType File -Path .\.claude\CLAUDE.md

# 內容範例:
# # 專案規範
# - 縮排用 2 空白
# - commit 前先跑 npm test
# - API handler 放在 src/api/handlers/
```

**使用情境大綱**
放團隊共用、會進版控的專案指令:建置/測試指令、編碼規範、架構決策、命名慣例。每次 session 啟動都會完整載入。

**使用情境範例**
DBA 團隊維護一個 MSSQL 部署腳本 repo,把「所有 .sql 檔結尾要加 GO」「連線一律用 sqlcmd -E(AD 驗證)」「禁止在腳本內寫死正式機 IP」寫進 ./CLAUDE.md 並 commit。同事 clone 下來後,Claude 啟動就自動套用這些規範,不用每次口頭交代。

---

## 全域/使用者 CLAUDE.md(User instructions)

**指令怎麼下(範例)**
```
# 路徑(Windows):%USERPROFILE%\.claude\CLAUDE.md
New-Item -ItemType Directory -Force -Path $env:USERPROFILE\.claude
New-Item -ItemType File -Path $env:USERPROFILE\.claude\CLAUDE.md

# 用編輯器開啟
notepad $env:USERPROFILE\.claude\CLAUDE.md

# 內容範例:
# - 輸出一律繁體中文
# - 不要在文字中使用全形破折號
```

**使用情境大綱**
放跨所有專案的個人偏好:輸出語言、程式碼風格、個人工具捷徑。只對自己生效,不會分享給團隊。

**使用情境範例**
你習慣 Claude 全部用繁體中文回覆、且不要用全形破折號。把這兩條寫進 ~/.claude/CLAUDE.md 後,不論在哪個 repo 開 Claude Code 都自動遵守,不必每個專案重設一次。

---

## 本機私人指令 CLAUDE.local.md(Local instructions)

**指令怎麼下(範例)**
```
# 專案根目錄,不進版控
New-Item -ItemType File -Path .\CLAUDE.local.md

# 加進 .gitignore(PowerShell 附加一行)
Add-Content -Path .\.gitignore -Value 'CLAUDE.local.md'

# 內容範例:
# - 我的測試沙箱 DB 是 10.10.20.6\SQLTEST
# - 偏好的測試帳號:svc_test
```

**使用情境大綱**
放專案內、但只屬於自己的私人偏好(沙箱 URL、個人測試資料),用 .gitignore 排除避免 commit。

**使用情境範例**
你在某 repo 上想記下自己慣用的測試機連線字串與測試資料路徑,但這些是個人環境、不該推給團隊。寫進 CLAUDE.local.md 並加進 .gitignore,只在你本機載入。

---

## 組織政策層級 CLAUDE.md(Managed policy)

**指令怎麼下(範例)**
```
# Windows 受管路徑(需系統管理員,通常由 MDM/GPO 派送):
# C:\Program Files\ClaudeCode\CLAUDE.md

# 或直接寫在 managed-settings.json 的 claudeMd 鍵:
{
  "claudeMd": "Always run `make lint` before committing.\nNever push directly to main."
}
```

**使用情境大綱**
IT/DevOps 集中派送、全機台全 repo 生效的指令(公司編碼標準、安全與法遵提醒)。個人設定無法排除,優先順序最高。

**使用情境範例**
作為 PayEasy IT,你要讓全公司開發機都遵守「禁止把連線密碼寫進程式碼」「正式機異動要先走 plan mode」。把這些放進受管 CLAUDE.md,透過 GPO 派送到所有開發者機器,個別工程師無法關掉。

---

## /init 自動產生 CLAUDE.md

**指令怎麼下(範例)**
```
# 在互動 session 內輸入:
/init

# 啟用新版互動式多階段流程(會問要不要一併建 skills/hooks):
# PowerShell 設環境變數後再開 claude
$env:CLAUDE_CODE_NEW_INIT = "1"
claude
```

**使用情境大綱**
讓 Claude 分析現有 codebase,自動產生含建置指令、測試方式、專案慣例的起手 CLAUDE.md。已存在時改為「建議改進」而非覆蓋。

**使用情境範例**
你接手一個沒有任何文件的舊 .NET + MSSQL 專案,在根目錄開 Claude Code 後輸入 /init。它掃過專案後生出一份 CLAUDE.md,列出 build/test 指令與資料夾結構,你再手動補上它看不出來的規範(例如「正式機只查不改」)。若 repo 已有 AGENTS.md,/init 會讀它並併入產生的 CLAUDE.md。

---

## /memory 檢視與編輯記憶

**指令怎麼下(範例)**
```
# 在互動 session 內輸入:
/memory

# 功能:
# - 列出本次 session 載入的所有 CLAUDE.md / CLAUDE.local.md / rules 檔
# - 切換 auto memory 開關
# - 提供開啟 auto memory 資料夾的連結
# - 選任一檔即用你的編輯器開啟
```

**使用情境大綱**
一站式檢視目前 session 到底載入了哪些記憶檔、開關 auto memory、並直接開檔編輯。也是排查「Claude 沒照 CLAUDE.md 做」的第一步。

**使用情境範例**
Claude 一直沒遵守你寫的縮排規則。你輸入 /memory 確認該 CLAUDE.md 有沒有被載入:若清單裡沒有它,代表放錯位置或沒被掃到;若有,就把規則寫得更具體。同時你也用它瀏覽 Claude 自己存了哪些 auto memory。

---

## # 開頭快速加記憶

**指令怎麼下(範例)**
```
# 在互動輸入框,訊息開頭打 # 再接內容,按 Enter:
# always use pnpm, not npm

# 按 Enter 後會跳出選單,選擇存到:
#  - Project(專案 CLAUDE.md)
#  - User(~/.claude/CLAUDE.md)
```

**使用情境大綱**
工作中臨時想到一條規則,用 # 前綴一行字快速存進最相關的 CLAUDE.md,不用切出去手動開檔。

**使用情境範例**
你在 debug 時發現「這個 repo 的 API 測試需要本機 Redis 才能跑」,當下不想中斷思路。直接打 `# API 測試需先啟動本機 Redis`,按 Enter 選 Project,這條就寫進專案 CLAUDE.md,下次 session 自動帶入。(注意:此 # 捷徑行為近期有版本變動,若無效可改用 /memory 或直接請 Claude『加進 CLAUDE.md』。)

---

## 請 Claude 直接寫入記憶(自然語言)

**指令怎麼下(範例)**
```
# 直接在對話中說(擇一):
記住:這個專案一律用 pnpm,不要用 npm

# 想存進 CLAUDE.md 而非 auto memory 時明講:
把「commit 前要跑 npm test」加進 CLAUDE.md
```

**使用情境大綱**
用自然語言叫 Claude 記東西。預設會存進 auto memory;若明確說「加進 CLAUDE.md」則寫入該檔。

**使用情境範例**
你糾正 Claude 一個慣性錯誤後說「以後這個 repo 的日期格式一律用 yyyy-MM-dd,記住」。Claude 會把它存進 auto memory;若你希望團隊也看到並進版控,就改說「把這條加進 CLAUDE.md」。

---

## Auto memory 自動記憶機制

**指令怎麼下(範例)**
```
# 預設開啟。關閉方式(擇一):

# 1) 專案 settings.json
{
  "autoMemoryEnabled": false
}

# 2) 環境變數(PowerShell)
$env:CLAUDE_CODE_DISABLE_AUTO_MEMORY = "1"

# 3) session 內用 /memory 的 auto memory 切換鈕

# 需要 Claude Code v2.1.59 以上,確認版本:
claude --version
```

**使用情境大綱**
Claude 邊工作邊自行記下對未來有用的學習(建置指令、debug 心得、架構筆記、你的偏好),不用你手動寫。介面出現「Writing memory / Recalled memory」即代表它在讀寫記憶。

**使用情境範例**
你連續幾次糾正 Claude「這個專案要用 dotnet build 而不是 msbuild」。Claude 判斷這對之後有用,自動存進 auto memory。下個 session 它就直接用對的指令,不必你再提醒。你可隨時用 /memory 稽核或刪掉它記的內容。

---

## Auto memory 儲存位置與設定

**指令怎麼下(範例)**
```
# 預設位置(每個 repo 一個目錄):
#   ~/.claude/projects/<project>/memory/
#   ├── MEMORY.md       (索引,每次 session 載入前 200 行或 25KB)
#   ├── debugging.md    (依需求讀取的主題檔)
#   └── ...

# 自訂位置(settings.json,須絕對路徑或 ~/ 開頭):
{
  "autoMemoryDirectory": "~/my-custom-memory-dir"
}
```

**使用情境大綱**
auto memory 以 git repo 為單位存放,同一 repo 的所有 worktree/子目錄共用一個記憶目錄;為純文字 markdown,可直接編輯或刪除。只有 MEMORY.md 的前 200 行(或 25KB)會在啟動時載入,主題檔則按需讀取。

**使用情境範例**
你想把所有專案的 auto memory 集中放到一個自管的同步資料夾,方便定期 review。在 settings.json 設 autoMemoryDirectory 為 ~/claude-memory 後,Claude 改寫到該處;你打開 MEMORY.md 就能看到它整理的索引,並把過時筆記手動刪掉。

---

## @path import 匯入語法

**指令怎麼下(範例)**
```
# 在 CLAUDE.md 任意處用 @ 引用其他檔(啟動時展開載入):
See @README for project overview and @package.json for available npm commands.

# 額外指令
- git workflow @docs/git-instructions.md

# 跨 worktree 共用個人指令,從家目錄匯入:
- @~/.claude/my-project-instructions.md

# 只想提到路徑、不要匯入時用反引號包起來:
# `@README`
```

**使用情境大綱**
用 @path/to/file 把其他檔展開併入 CLAUDE.md。支援相對與絕對路徑(相對路徑相對於含 import 的檔),可遞迴最多 4 層;程式碼區塊/反引號內的 @ 不會被當 import。

**使用情境範例**
你的專案已有一份給其他 AI 工具用的 AGENTS.md。你不想複製內容,於是在 CLAUDE.md 第一行寫 `@AGENTS.md`,下面再加幾條 Claude 專屬規則。Claude 啟動時先載入 AGENTS.md 再接上後面內容,兩邊工具讀同一份來源。(Windows 建立 symlink 需管理員權限,所以用 @import 而非 symlink。)

---

## .claude/rules/ 規則檔與路徑限定載入

**指令怎麼下(範例)**
```
# 目錄結構:
#   .claude/rules/code-style.md
#   .claude/rules/testing.md

# 路徑限定(檔案開頭加 YAML frontmatter),只在處理符合的檔時載入:
---
paths:
  - "src/api/**/*.ts"
  - "src/**/*.{ts,tsx}"
---
# API 開發規則
- 所有端點都要做輸入驗證

# 使用者層級規則(對所有專案生效):
#   ~/.claude/rules/preferences.md
```

**使用情境大綱**
把大型專案的指令拆成多個主題檔放 .claude/rules/。沒有 paths 的規則啟動即載入(優先級同 .claude/CLAUDE.md);有 paths 的只在 Claude 讀到符合 glob 的檔時才載入,省 context。

**使用情境範例**
你的 monorepo 同時有前端 TypeScript 與後端 SQL。你把 API 驗證規範放 .claude/rules/api.md 並設 paths 為 src/api/**/*.ts,把 SQL 命名規範放另一檔設 *.sql。Claude 只有在動到對應檔案時才把該規則拉進 context,平時不佔空間,也避免規則互相干擾。
