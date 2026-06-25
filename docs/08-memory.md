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
IT/DevOps 集中派送、全機台全 repo 生效的指令(公司編碼標準、安全與法遵提醒)。它最先載入(載入順序最廣),且個人設定的 claudeMdExcludes 無法把它排除。但要特別注意:managed policy CLAUDE.md 仍然只是「context(行為引導)」,不是技術上的強制設定,Claude 不保證嚴格遵守。若要硬性強制(例如真的擋掉某些工具/指令/路徑),必須改用 managed settings(如 permissions.deny、sandbox.enabled)或 PreToolUse hook,這些才是由客戶端強制執行、不受 Claude 判斷影響的層級。

**使用情境範例**
作為 PayEasy IT,你要讓全公司開發機都遵守「禁止把連線密碼寫進程式碼」「正式機異動要先走 plan mode」這類行為引導,可放進受管 CLAUDE.md 透過 GPO 派送,個別工程師無法用 claudeMdExcludes 排除。但若你要的是「絕對不能執行某個刪庫指令」這種硬擋,光靠受管 CLAUDE.md 不夠(它只是引導),要在 managed-settings.json 用 permissions.deny 或寫 PreToolUse hook 才真正擋得住。

---

## CLAUDE.md 載入機制(目錄樹往上串接 + 優先序)

**指令怎麼下(範例)**
```
# 假設你在 foo/bar/ 開 Claude Code,它會從 cwd 沿目錄樹往上找,
# 每一層都檢查 CLAUDE.md 與 CLAUDE.local.md,全部「串接」進 context(非互相覆蓋):
#   foo/bar/CLAUDE.md
#   foo/bar/CLAUDE.local.md
#   foo/CLAUDE.md
#   foo/CLAUDE.local.md
#   ...(一路往上到檔案系統根)

# 整體載入順序由「最廣」到「最具體」(broadest → specific):
#   1) Managed policy(受管政策)
#   2) User(~/.claude/CLAUDE.md)
#   3) Project(./CLAUDE.md 或 ./.claude/CLAUDE.md)
#   4) Local(./CLAUDE.local.md)
# 越接近啟動目錄的指令越後讀;同一層內 CLAUDE.local.md 接在 CLAUDE.md 之後。

# 用 /memory 確認本次 session 實際載入了哪些檔
/memory
```

**使用情境大綱**
Claude 不是只讀一個 CLAUDE.md,而是從目前工作目錄沿目錄樹往上,把每一層的 CLAUDE.md 與 CLAUDE.local.md 全部串接進 context(不是後者覆蓋前者)。跨目錄樹的內容由根往下排序,所以越靠近你啟動位置的指令越後被讀到。整體優先序由廣到細:Managed policy → User → Project → Local。位於 cwd 之下的子目錄裡的 CLAUDE.md/CLAUDE.local.md 不會在啟動時載入,而是等到 Claude 讀到該子目錄裡的檔案時才載入。

**使用情境範例**
你的 monorepo 結構是 repo/ 根有一份團隊共用 CLAUDE.md,services/payment/ 子目錄又有一份該服務專屬的 CLAUDE.md。你在 services/payment/ 開 Claude Code,啟動時會同時載入 repo/CLAUDE.md 與 services/payment/CLAUDE.md(後者較具體、後讀)。但若你在 repo/ 根啟動,services/payment/CLAUDE.md 不會一開始就載入,要等 Claude 動到該目錄底下的檔案才會帶進來。用 /memory 可隨時核對清單。

---

## claudeMdExcludes 排除特定 CLAUDE.md

**指令怎麼下(範例)**
```
# 在 .claude/settings.local.json(讓排除只留在本機)用 path/glob 排除被掃到的祖層 CLAUDE.md:
{
  "claudeMdExcludes": [
    "**/monorepo/CLAUDE.md",
    "/home/user/monorepo/other-team/.claude/rules/**"
  ]
}

# 規則:
# - 比對的是「絕對路徑」,用 glob 語法
# - 可設在任一 settings 層(user / project / local / managed policy),各層的陣列會合併
# - managed policy CLAUDE.md 不可被排除(確保組織指令一定生效)
```

**使用情境大綱**
在大型 monorepo 裡,沿目錄樹往上會把其他團隊、跟你工作無關的祖層 CLAUDE.md 也掃進來。用 claudeMdExcludes 以 path 或 glob 把它們跳過,減少雜訊與 context 浪費。比對對象是絕對路徑;可在任一設定層設定且多層陣列會合併。唯一排除不掉的是 managed policy CLAUDE.md。

**使用情境範例**
你在公司 monorepo 的 services/payment/ 工作,但 repo 根與隔壁 other-team/ 都各有大量與你無關的 CLAUDE.md/rules,每次都被載入。你在 .claude/settings.local.json 加上 claudeMdExcludes,用 glob 把那些祖層檔案排除,只留下跟 payment 服務相關的指令。受管派送的組織 CLAUDE.md 則照樣保留,排不掉也不該排。

---

## CLAUDE.md 是 context 不是強制設定

**指令怎麼下(範例)**
```
# CLAUDE.md(含受管)都是「context / 行為引導」,在 system prompt 之後以 user message 餵入,
# Claude 會盡量遵守,但不保證嚴格遵守(尤其指令模糊或互相衝突時)。

# 要「硬擋、不受 Claude 判斷影響」必須改用以下機制:

# 1) PreToolUse hook:在工具執行前以 shell 命令攔截(必擋的動作放這裡)
# 2) managed settings(managed-settings.json):由客戶端強制執行
#    {
#      "permissions": { "deny": ["Bash(rm -rf*)"] },
#      "sandbox": { "enabled": true }
#    }
```

**使用情境大綱**
不論專案、使用者、本機或受管的 CLAUDE.md,本質都是 context(行為引導),不是技術強制層;Claude 會嘗試遵守但不保證百分百,指令越具體、越不衝突,遵從度越高。凡是「必須在某時點執行」或「絕對不能做」的硬性需求,要用 PreToolUse hook 或 managed settings(permissions.deny、sandbox.enabled 等),這些是由客戶端強制執行、與 Claude 的判斷無關。

**使用情境範例**
你在 CLAUDE.md 寫了「禁止對正式機執行 DROP / TRUNCATE」,但偶爾 Claude 在複雜任務中還是動手。原因是 CLAUDE.md 只是引導不是硬擋。正確做法:把這條改寫成 PreToolUse hook,在偵測到危險 SQL 時直接擋下並回報;或在 managed settings 用 permissions.deny 封鎖對應指令。CLAUDE.md 留作「為什麼這樣規範」的說明,真正的攔截交給 hook / settings。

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

## # 前綴快速加記憶(歷史功能,可能已失效)

**指令怎麼下(範例)**
```
# 舊版行為:在互動輸入框,訊息開頭打 # 再接內容,按 Enter,
# 會跳出選單讓你選存到 Project 或 User 的 CLAUDE.md。
#  例如:# always use pnpm, not npm

# 現行官方記憶文件已不再記載此 # 前綴捷徑,且多個平台/版本上已失效。
# 改用以下任一現行做法:
#  1) 自然語言請 Claude 記住(預設存進 auto memory):
#     記住:這個專案一律用 pnpm,不要用 npm
#  2) 明講寫入 CLAUDE.md:
#     把「commit 前要跑 npm test」加進 CLAUDE.md
#  3) 用 /memory 直接開檔編輯
```

**使用情境大綱**
這是早期版本提供的捷徑:訊息開頭打 # 一行字快速存進 CLAUDE.md。官方現行記憶文件已不再記載,且在多個平台/版本上已失效,因此此處僅作歷史說明,不再當現行主功能介紹。要臨時加一條記憶,請改用自然語言請 Claude 記住(預設存 auto memory),或用 /memory 開檔編輯。

**使用情境範例**
你在 debug 時發現「這個 repo 的 API 測試需要本機 Redis 才能跑」,當下不想中斷思路。不要再依賴 # 前綴捷徑,直接在對話說「記住:API 測試需先啟動本機 Redis」,Claude 會存進 auto memory;若希望進版控給團隊看,就說「把這條加進 CLAUDE.md」。也可用 /memory 自己開檔補上。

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

## CLAUDE.md 大小與 context 成本(200 行建議)

**指令怎麼下(範例)**
```
# 建議:每個 CLAUDE.md 目標控制在 200 行以內。
#   - CLAUDE.md 一律「整份」載入,不像 auto memory 的 MEMORY.md 有前 200 行/25KB 上限
#   - 檔案越大,吃的 context 越多,且會降低 Claude 的遵從度
#   - 太大時優先改用 path-scoped 的 .claude/rules/(只在動到符合檔案時才載入)

# 注意:@import 只幫「組織」不省 context
#   被 @ 匯入的檔在啟動時一樣會展開載入進 context,拆檔不會減少 token

# 外部 import 首次出現時會跳核可對話
#   列出要匯入的外部檔;若你拒絕,該些 import 從此停用且對話不再跳出

# /compact 之後:
#   - 專案根 CLAUDE.md 會自動從磁碟重讀並重新注入
#   - 子目錄(nested)的 CLAUDE.md 不會自動重注入,要等下次讀到該目錄檔案才重載
```

**使用情境大綱**
CLAUDE.md 是整份載入(與 MEMORY.md 的前 200 行/25KB 上限不同),所以每份目標 <200 行:過大不只多吃 context,還會降低遵從度。要瘦身請優先用 .claude/rules/ 的 path-scoped 規則,讓指令只在相關檔案出現時才載入。用 @import 拆檔只是「組織上」整潔,被匯入的檔啟動時照樣展開進 context,並不省 token;而且第一次遇到外部 import 會跳出核可對話,拒絕後就停用且不再詢問。compact 後,專案根 CLAUDE.md 會自動重讀重注入,但子目錄的 nested CLAUDE.md 不會,要等再次讀到該目錄的檔才重載。

**使用情境範例**
你的專案 CLAUDE.md 膨脹到四百多行,發現 Claude 對其中規則時靈時不靈。你先把「只跟 API 相關」的條目搬到 .claude/rules/api.md 並設 paths,把根 CLAUDE.md 砍到 150 行以內,遵從度明顯回升。你原本以為用 @import 拆成多檔就能省 context,實測 token 沒減少(因為匯入檔一樣載入)。某次 /compact 後你發現子目錄規則「不見了」,其實是 nested CLAUDE.md 尚未重載,等 Claude 再讀到該目錄檔案就回來了;而根 CLAUDE.md 則一直都在。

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
