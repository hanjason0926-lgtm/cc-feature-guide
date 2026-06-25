# 內建斜線指令 (Slash Commands)

## /help 顯示說明與指令清單

**指令怎麼下(範例)**
```
/help
```

**使用情境大綱**
開啟內建說明,列出當前可用的所有指令與基本操作。

**使用情境範例**
第一次裝好 Claude Code,不確定有哪些斜線指令可用,直接輸入 /help 看完整清單與快速入門,再決定要先跑 /init 還是 /model。

---

## /clear 清空對話開新局

**指令怎麼下(範例)**
```
/clear
/clear 重構登入模組
```

**使用情境大綱**
開一段全新空白上下文的對話,專案記憶(CLAUDE.md)保留,舊對話仍可在 /resume 找到。可加名稱替舊對話貼標籤。別名 /reset、/new。

**使用情境範例**
剛跟 Claude 處理完一支 SQL 報表查詢,接下來要查完全無關的 SSIS lineage 問題。輸入 /clear 把上一段冗長上下文清掉,避免舊內容干擾新任務,而舊對話還能用 /resume 找回。

---

## /compact 壓縮對話節省上下文

**指令怎麼下(範例)**
```
/compact
/compact 只保留與防火牆設定有關的結論
```

**使用情境大綱**
在同一段對話內把目前內容摘要壓縮,釋放上下文空間。可附帶聚焦指示讓摘要保留你要的重點。

**使用情境範例**
排查 NEWDB06 當機的對話已經很長,context 快滿但還想接著問。輸入 /compact 只保留與 missed-schedule 觸發 shutdown 有關的結論,把細節壓掉騰出空間繼續追。

---

## /context 視覺化上下文用量

**指令怎麼下(範例)**
```
/context
/context all
```

**使用情境大綱**
以彩色方格圖呈現目前上下文的佔用分布,標出吃 context 的工具、記憶膨脹與容量警告。加 all 展開逐項明細。

**使用情境範例**
覺得回應變慢、懷疑 context 被某個 MCP server 或大檔塞爆。先跑 /context 看方格圖,發現某工具佔很大,再決定要不要 /compact 或關掉該工具。

---

## /model 切換模型

**指令怎麼下(範例)**
```
/model
/model sonnet
/model opus
```

**使用情境大綱**
切換使用的 AI 模型並存成新工作階段預設;支援的模型可用左右鍵調整 effort。不帶參數會開選單,在某列按 s 只切當前 session。

**使用情境範例**
平常用 Opus 跑複雜的維運分析,但接下來只是請它幫忙改幾行 PowerShell 腳本。輸入 /model 開選單,按 s 把當前 session 切到較輕的模型省額度,做完再切回。

---

## /agents 管理子代理 (subagents)

**指令怎麼下(範例)**
```
/agents
```

**使用情境大綱**
開啟子代理 (subagent) 設定管理介面,建立或調整可被委派側任務的代理。

**使用情境範例**
想固定一個「DBA 巡檢」子代理專門跑唯讀查詢、不准改設定。輸入 /agents 進管理介面新增這個 subagent,設定它的權限與系統提示,之後就能把巡檢任務丟給它平行跑。

---

## /mcp 管理 MCP 伺服器連線

**指令怎麼下(範例)**
```
/mcp
/mcp reconnect notion
/mcp disable all
/mcp enable slack
```

**使用情境大綱**
管理 MCP server 連線與 OAuth 認證。不帶參數開互動清單;reconnect <server> 重連單一斷線伺服器;enable/disable 接伺服器名或 all 直接改連線狀態。

**使用情境範例**
notion MCP server 顯示斷線、相關指令都不能用。先跑 /mcp 看清單確認狀態,再 /mcp reconnect notion 單獨把它重連,不必重啟整個 session。

---

## /config 開設定介面或直接設值

**指令怎麼下(範例)**
```
/config
/config theme=dark
/config model=sonnet
/config thinking=false
/config --help
```

**使用情境大綱**
開啟 Settings 介面調整主題、模型、輸出風格等偏好。新版可直接傳 key=value 不開介面;--help 列出所有可設定的 key。別名 /settings。

**使用情境範例**
想把編輯模式改成 Vim、順便換深色主題。輸入 /config 進設定介面找 Editor mode 改成 Vim;若只是換主題嫌開介面慢,直接打 /config theme=dark 一行搞定。

---

## /resume 回到或挑選舊對話

**指令怎麼下(範例)**
```
/resume
/resume 重構登入模組
```

**使用情境大綱**
以 ID 或名稱回到先前的對話,或開 session 選單挑選。背景 session 在選單會標示 bg。別名 /continue。

**使用情境範例**
昨天用 /clear 開新局前處理到一半的 SSIS 問題想接著做。輸入 /resume 開選單,挑出昨天那段(或之前用 /clear 命名過的標籤)直接接續,不必從頭交代背景。

---

## /rewind 倒回對話與程式碼到檢查點

**指令怎麼下(範例)**
```
/rewind
```

**使用情境大綱**
把對話和/或程式碼倒回到先前的檢查點,或從選定訊息開始重做摘要。別名 /checkpoint、/undo。也可在空輸入時按 Esc 兩次叫出。

**使用情境範例**
請 Claude 改了三支腳本後發現方向錯了,想退回改動前的狀態。輸入 /rewind 選到改動前的檢查點,把程式碼和對話一起倒回,重新給更清楚的指示。

---

## /cd 移動工作階段到新目錄

**指令怎麼下(範例)**
```
/cd D:\git_project\SSIS_lineage
```

**使用情境大綱**
把目前 session 移到新的工作目錄,保留 prompt cache,新目錄的 CLAUDE.md 會以訊息附加。需 v2.1.169 以上。只想多授權一個目錄而不搬家用 /add-dir。

**使用情境範例**
在主專案開著 session,需求改成處理隔壁的 SSIS_lineage 資料夾。輸入 /cd D:\git_project\SSIS_lineage 把 session 搬過去,讀入該目錄的 CLAUDE.md,之後 --resume 也從那裡找得到。

---

## /add-dir 新增可存取目錄

**指令怎麼下(範例)**
```
/add-dir D:\git_project\shared_scripts
```

**使用情境大綱**
在當前 session 新增一個可存取檔案的工作目錄,但該目錄的 .claude 設定多半不會被載入。之後可從該目錄用 --continue 或 --resume 續接。

**使用情境範例**
主要在 D:\git_project 工作,但要參照另一顆磁碟的共用腳本資料夾。輸入 /add-dir D:\git_project\shared_scripts 授權存取,讓 Claude 能讀那邊的檔案而不搬移整個 session。

---

## /init 產生專案 CLAUDE.md

**指令怎麼下(範例)**
```
/init
```

**使用情境大綱**
為專案產生起始的 CLAUDE.md 說明檔。設環境變數可走互動式流程,連 skills、hooks、個人記憶檔一起設定。

**使用情境範例**
剛 clone 下來一個沒有 CLAUDE.md 的新 repo。先跑 /init 讓 Claude 掃過程式碼產出起始說明檔,之後再用 /memory 微調內容。若想走互動式流程,在 PowerShell 先設 $env:CLAUDE_CODE_NEW_INIT = "1" 再啟動。

---

## /memory 編輯記憶檔與自動記憶

**指令怎麼下(範例)**
```
/memory
```

**使用情境大綱**
編輯 CLAUDE.md 記憶檔、開關 auto-memory,並檢視自動記憶條目。

**使用情境範例**
想把「生產 DB 預設只查、改設定要先說」這條偏好固定寫進專案記憶。輸入 /memory 開記憶檔編輯,把這條規則加進去,之後每次對話都會自動套用。

---

## /review 審查 GitHub PR

**指令怎麼下(範例)**
```
/review
/review 446
/review https://github.com/org/repo/pull/446
```

**使用情境大綱**
審查指定的 GitHub pull request,沿用與 /code-review 相同的引擎。不帶參數會列出開啟中的 PR 供挑選。需 gh CLI。

**使用情境範例**
同事開了 PR #446 請你看。輸入 /review 446,Claude 抓下 diff 做唯讀審查列出正確性問題與可簡化處;若記不得編號,直接 /review 開清單挑。

---

## /code-review 審查目前 diff

**指令怎麼下(範例)**
```
/code-review
/code-review high
/code-review --fix
/code-review --comment 446
/code-review ultra
```

**使用情境大綱**
審查目前工作區 diff 的正確性 bug 與可重用/簡化/效率的清理點。--fix 套用修正、--comment 貼成 PR 行內留言、ultra 跑雲端深度審查。可指定 effort 等級。

**使用情境範例**
改完一批腳本還沒 commit,想先自我審查。輸入 /code-review high 做較深的一輪;確認建議沒問題後再跑 /code-review --fix 直接把修正套到工作區。

---

## /security-review 安全性審查

**指令怎麼下(範例)**
```
/security-review
```

**使用情境大綱**
分析目前分支的待提交變更找安全漏洞,檢視 git diff 並指出注入、認證、資料外洩等風險。

**使用情境範例**
改了一段會組 SQL 字串、又處理 AD 認證的程式碼,送出前想確認沒漏洞。輸入 /security-review,Claude 針對 diff 點出可能的 SQL injection 與認證問題再交付。

---

## /permissions 管理工具權限規則

**指令怎麼下(範例)**
```
/permissions
```

**使用情境大綱**
管理 allow、ask、deny 的工具權限規則,可依範圍檢視、增刪規則、管理工作目錄、檢視 auto mode 拒絕紀錄。別名 /allowed-tools。

**使用情境範例**
老是被某些唯讀的 sqlcmd 查詢跳權限確認很煩。輸入 /permissions 進對話框,把這類安全的唯讀指令加進 allow 規則,之後就不再每次都問。

---

## /hooks 檢視 hook 設定

**指令怎麼下(範例)**
```
/hooks
```

**使用情境大綱**
檢視針對工具事件設定的 hook(掛勾)組態。

**使用情境範例**
想確認是不是有設了「Claude 停止時跑某個通知腳本」的 hook 卻沒生效。輸入 /hooks 檢視目前各事件掛了哪些 hook,核對設定是否正確。

---

## /cost 顯示用量與花費 (別名 /usage)

**指令怎麼下(範例)**
```
/cost
/usage
/stats
```

**使用情境大綱**
顯示 session 花費、方案用量上限與活動統計;付費方案還會按 skill、subagent、plugin、MCP server 拆解。/cost 與 /stats 都是 /usage 的別名。

**使用情境範例**
想知道這個月座位等級到底夠不夠用、額度燒在哪。輸入 /usage 看用量上限與依 MCP server/skill 的花費拆解,順便確認 rate_limit_tier。

---

## /vim Vim 編輯模式(已移除,改用 /config)

**指令怎麼下(範例)**
```
# v2.1.92 起 /vim 已移除,改在設定切換:
/config
# → Editor mode → 選 Vim
```

**使用情境大綱**
舊版用來切換 Vim/Normal 編輯模式,v2.1.92 起已移除。現在改用 /config 的 Editor mode 開啟 Vim 模式。

**使用情境範例**
習慣 Vim 鍵位想在輸入框用 hjkl 移動、dd 刪行。新版打 /vim 會說找不到指令,改輸入 /config 進 Editor mode 把編輯模式設成 Vim 即可。

---

## /terminal-setup 設定終端機鍵位

**指令怎麼下(範例)**
```
/terminal-setup
```

**使用情境大綱**
為 Shift+Enter 等快捷鍵設定終端機鍵位綁定。只在需要的終端機(如 VS Code、Cursor、Devin Desktop、Alacritty、Zed)才顯示。

**使用情境範例**
在 VS Code 內建終端機用 Claude Code,想用 Shift+Enter 換行卻直接送出。輸入 /terminal-setup 安裝對應綁定,之後 Shift+Enter 就能正常多行輸入。

---

## /login 登入 Anthropic 帳號

**指令怎麼下(範例)**
```
/login
```

**使用情境大綱**
登入你的 Anthropic 帳號。

**使用情境範例**
換了一台機器或 token 過期,啟動後提示未登入。輸入 /login 走認證流程登入帳號,確認用的是 claude.ai 訂閱座位而非 API 計費。

---

## /logout 登出帳號

**指令怎麼下(範例)**
```
/logout
```

**使用情境大綱**
從你的 Anthropic 帳號登出。

**使用情境範例**
在共用的測試機上用完 Claude Code,不想留登入狀態。輸入 /logout 登出帳號再離開,避免別人接續用到你的座位。

---

## /status 開啟狀態頁

**指令怎麼下(範例)**
```
/status
```

**使用情境大綱**
開啟 Settings 介面的 Status 分頁,顯示版本、模型、帳號與連線狀態。Claude 回應中也能執行,不必等回應結束。

**使用情境範例**
懷疑連線或登入狀態有問題、也想確認跑的是哪個模型與版本。輸入 /status 看 Status 分頁一次掌握版本、帳號、模型與連線健康。

---

## /doctor 診斷安裝與設定

**指令怎麼下(範例)**
```
/doctor
```

**使用情境大綱**
診斷並驗證 Claude Code 的安裝與設定,結果以狀態圖示呈現。按 f 可讓 Claude 自動修復回報的問題。

**使用情境範例**
升級後行為怪怪的、懷疑設定壞了。輸入 /doctor 跑健檢看哪幾項亮紅燈,若有可自動修的問題按 f 讓 Claude 直接修。

---

## /debug 開啟除錯紀錄並排查

**指令怎麼下(範例)**
```
/debug
/debug MCP server 載入後卡住
```

**使用情境大綱**
為當前 session 開啟 debug 紀錄並讀 session 除錯日誌排查問題。可附上問題描述聚焦分析。也可啟動時用 claude --debug。

**使用情境範例**
遇到 headless claude 載 MCP server 後卡在生成中的老問題。session 內輸入 /debug MCP server 載入後卡住,讓它開始擷取除錯日誌並針對 pipe 死結分析。

---

## /feedback 回報問題或分享對話

**指令怎麼下(範例)**
```
/feedback
/feedback 生成時 GIF 進度條尺寸跑掉
```

**使用情境大綱**
送出回饋、回報 bug 或分享你的對話(會附帶 session 上下文)。別名 /bug、/share。

**使用情境範例**
踩到 text-to-motion 進度條尺寸的 bug,想連同重現的 session 一起回報。輸入 /feedback 生成時 GIF 進度條尺寸跑掉,把對話上下文一起附上送出。

---

## /export 匯出對話

**指令怎麼下(範例)**
```
/export
/export incident_notes.txt
```

**使用情境大綱**
把目前對話匯出成純文字。帶檔名直接寫檔;不帶則開對話框可複製到剪貼簿或存檔。

**使用情境範例**
剛排查完 NEWDB06 當機,想把整段對話留存成事件紀錄。輸入 /export incident_2026_notes.txt 直接寫成檔,之後貼進工單或內部知識庫。

---

## /ide 管理 IDE 整合

**指令怎麼下(範例)**
```
/ide
```

**使用情境大綱**
管理 IDE 整合並顯示狀態。

**使用情境範例**
在 VS Code 內用 Claude Code,想確認 IDE 整合有沒有連上、能不能讀到編輯器選取與 diagnostics。輸入 /ide 查看整合狀態並管理連線。

---

## /diff 互動式檢視變更

**指令怎麼下(範例)**
```
/diff
```

**使用情境大綱**
開啟互動式 diff 檢視器,顯示未提交的變更與逐回合 diff。左右鍵切換 git diff 與各回合,上下鍵瀏覽檔案。

**使用情境範例**
Claude 連改了好幾回合,送出前想逐一檢視到底動了什麼。輸入 /diff,用左右鍵在整體 git diff 與單一回合間切換,上下鍵看每個檔案的改動。

---

## /plan 進入計畫模式

**指令怎麼下(範例)**
```
/plan
/plan 修正登入認證的 bug
```

**使用情境大綱**
直接從輸入框進入 plan 模式;可附任務描述,進模式後立刻以該任務開始規劃。

**使用情境範例**
要動一個跨多支腳本的大改動,想先讓 Claude 規劃不要直接改檔。輸入 /plan 重構 SSIS lineage 三個入口腳本,先看計畫確認方向再執行。

---

## /skills 列出可用 skills

**指令怎麼下(範例)**
```
/skills
```

**使用情境大綱**
列出可用的 skills。按 t 依 token 數排序;按 Space 隱藏某個 skill(對 Claude 或 / 選單),再按 Enter 儲存。

**使用情境範例**
想知道現在掛了哪些 skill、哪個特別吃 token。輸入 /skills 看清單,按 t 依 token 排序,把用不到又佔空間的 skill 按 Space 隱藏起來。

---

## /resume 之外的分支:/branch 分叉對話

**指令怎麼下(範例)**
```
/branch
/branch 試另一種修法
```

**使用情境大綱**
在目前對話的這個點建立分支,讓你試另一個方向又不弄丟原對話。會切進分支並保留原對話(可用 /resume 回去)。把側任務丟給背景子代理則用 /fork。

**使用情境範例**
目前的修法看起來可行但想試一個風險較高的替代方案。輸入 /branch 試另一種修法 分叉出去實驗,失敗就用 /resume 回到原本那條線。

---

## /statusline 設定狀態列

**指令怎麼下(範例)**
```
/statusline
/statusline 顯示目前分支與模型
```

**使用情境大綱**
設定 Claude Code 的狀態列。可描述你要的內容,或不帶參數自動從你的 shell 提示字元設定。

**使用情境範例**
想在底部狀態列固定看到目前 git 分支、模型與工作目錄。輸入 /statusline 顯示目前分支、模型與目錄,讓它幫你產生對應的狀態列設定。

---

## /release-notes 檢視更新紀錄

**指令怎麼下(範例)**
```
/release-notes
```

**使用情境大綱**
以互動式版本選擇器檢視 changelog,可挑特定版本看其 release notes,或選顯示全部版本。

**使用情境範例**
升級後想知道新版多了什麼、有沒有跟踩過的坑相關的修正。輸入 /release-notes 挑剛升上的版本看更新內容,確認 /vim、/pr-comments 這類指令的異動。

---

## /upgrade 升級方案

**指令怎麼下(範例)**
```
/upgrade
```

**使用情境大綱**
開啟升級頁面切換到更高的方案層級。只在 Pro 與 Max 方案顯示。

**使用情境範例**
覺得目前座位等級的額度不夠跑大量雲端審查。輸入 /upgrade 開升級頁,評估是否要切到更高方案層級。

---

## /privacy-settings 隱私設定

**指令怎麼下(範例)**
```
/privacy-settings
```

**使用情境大綱**
檢視與更新你的隱私設定。只對 Pro 與 Max 方案訂閱者開放。

**使用情境範例**
公司資安要求確認對話資料的使用與訓練選項設定。輸入 /privacy-settings 檢視並調整隱私相關的開關。

---

## /copy 複製上一則回應

**指令怎麼下(範例)**
```
/copy
/copy 2
```

**使用情境大綱**
把上一則助理回應複製到剪貼簿。帶數字 N 複製第 N 新的回應;有程式碼區塊時開選擇器挑個別區塊,按 w 可寫檔(SSH 下好用)。

**使用情境範例**
Claude 給了一段 PowerShell 腳本,想直接貼進編輯器。輸入 /copy 開選擇器只挑那個程式碼區塊複製;若是透過 SSH 連線剪貼簿不通,就按 w 寫成檔案。

---

## /rename 重新命名工作階段

**指令怎麼下(範例)**
```
/rename
/rename NEWDB06 當機排查
```

**使用情境大綱**
重新命名目前 session 並把名稱顯示在提示列。不帶名稱會依對話歷史自動產生一個。

**使用情境範例**
同時開好幾個 session 容易搞混。輸入 /rename NEWDB06 當機排查 把這段命名清楚,之後在提示列與 /resume 選單一眼就能認出。

---

## /exit 離開 CLI

**指令怎麼下(範例)**
```
/exit
/quit
```

**使用情境大綱**
離開 CLI。若在附掛的背景 session 中,這會改成 detach 且 session 繼續執行。別名 /quit。

**使用情境範例**
工作告一段落要關掉 Claude Code。輸入 /exit 離開;若當下是附掛在一個背景 session,/exit 只會脫離而讓那個 session 在背景繼續跑。
