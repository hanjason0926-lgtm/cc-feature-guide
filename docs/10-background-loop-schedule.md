# 背景任務 / Loop / 排程

## 背景執行 Bash 指令(run_in_background)

**指令怎麼下(範例)**
```
在對話裡直接這樣交代,Claude 會用 run_in_background: true 起一個背景工作:

幫我在背景啟動開發伺服器:npm run dev,然後繼續做別的事

# Claude 內部對 Bash 工具會帶 run_in_background: true
# 之後查看輸出/管理,輸入:
/tasks
# (也可用平行別名 /bashes,兩者等效,/bashes 不是舊名)
```

**使用情境大綱**
長時間執行的程序(dev server、watch build、長測試)丟到背景跑,Claude 不用卡在那條指令,可同時繼續做別的事。

**使用情境範例**
你正在改一個前端專案,想邊看畫面邊改 code。你叫 Claude「在背景開 npm run dev」,Claude 用背景 Bash 把伺服器跑起來,terminal 不會被佔住;接著你繼續請它改元件,需要時打 /tasks 看 dev server 的輸出有沒有報錯。

---

## 檢視與管理背景工作 /tasks(/bashes)

**指令怎麼下(範例)**
```
/tasks

# 平行別名(等效,不是舊名):
/bashes

# 用自然語言請 Claude 收掉某個背景工作:
停掉那個跑 pytest 的背景工作
```

**使用情境大綱**
列出並管理目前 session 在背景跑的所有東西:背景 Bash、monitor、子代理、背景指令等,可查狀態、看輸出、停止。

**使用情境範例**
你陸續丟了 dev server、一個 watch 測試、還有一個長編譯到背景。過了一陣子不確定哪些還在跑,打 /tasks 一次看清楚每條的狀態與最近輸出,把已經沒用的那條停掉。背景送 session 之前若有在跑的工作,/tasks 也能讓你先確認再決定要不要放棄它們。

---

## Monitor 事件式背景監看

**指令怎麼下(範例)**
```
請 Claude 用 Monitor 工具盯著某個東西,有變化才回報(避免一直輪詢):

盯著 logs/app.log,出現 ERROR 就立刻告訴我

每 30 秒檢查一次這個 PR 的 CI 狀態,狀態變了再通知我

# Monitor 沿用 Bash 的權限規則;需 Claude Code v2.1.98+
# 不支援的情況:Bedrock/Vertex/Foundry;或設了 DISABLE_TELEMETRY、CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC 時也不可用
```

**使用情境大綱**
Claude 在背景跑一個小腳本(tail log、輪詢 PR/CI、監看目錄),每一行輸出即時回傳,有事件才插話,你可以繼續在同一個 session 工作。

**使用情境範例**
你在等一個跑很久的部署。與其每幾分鐘自己去看 log,你叫 Claude「tail 部署 log,看到 ERROR 或 deploy finished 就告訴我」。Claude 用 Monitor 背景監看,你照常請它改別的檔案,真的出現錯誤時它才主動打斷你回報。比起重複跑 /loop 輪詢,Monitor 更省 token、反應更即時。

---

## 背景 Agent / Agent View(claude agents)

**指令怎麼下(範例)**
```
# 從 shell 開啟 agent view 總覽所有背景 session(PowerShell):
claude agents

# 只看某個專案底下的 session(需 v2.1.141+):
claude agents --cwd D:\git_project\my-app

# 開 agent view 時設定預設模型/權限模式:
claude agents --permission-mode plan --model opus --effort high

# agent view 內:輸入框打 prompt + Enter 派一個新背景 session
# Space 預覽、Enter/→ 進入、← 退回、Ctrl+X 停止、Ctrl+T 釘選
```

**使用情境大綱**
用一個畫面總覽、派發、管理多個獨立的背景 Claude session,各自是完整對話、不需開著 terminal 也會繼續跑,需要你時才介入。

**使用情境範例**
早上你有三件互不相干的事:修一個 bug、review 一個 PR、查一支 flaky test。你 claude agents 開總覽,在輸入框分別派三個背景 session,然後去開會。回來看哪一列變成『需要輸入』或已經開好 PR(列右邊顯示 PR 編號顏色),只對需要你的那一列按 Space 預覽回覆或按 Enter 進去處理。

---

## Agent View 更多快捷鍵與過濾語法

**指令怎麼下(範例)**
```
# 派發類:
Shift+Enter   # 派一個新背景 session 並立刻 attach 進去
!pytest -x    # 輸入框以 ! 開頭 = 派一條 Bash 背景工作(非 Claude session)

# 切換與管理:
Alt+1 .. Alt+9  # 切到聚焦目錄裡的第 1~9 個 session
Ctrl+S          # 切換分組(依狀態 / 依目錄)
Ctrl+R          # 改 session 名稱
Ctrl+G          # 用 $VISUAL / $EDITOR 編輯派發 prompt

# 過濾(在輸入框打,而不是派發):
a:code-reviewer   # 只看跑某個 agent 的 session
s:working         # 只看某狀態;s:blocked = 所有在等你的
#2048             # 或貼 PR URL:鎖定在處理該 PR 的 session

# 從 shell 看 / 收 supervisor(daemon):
claude daemon status              # 印 supervisor 狀態、版本、socket 目錄、worker 數
claude daemon stop --any         # 停掉 supervisor 與它託管的背景 session
claude daemon stop --any --keep-workers  # 停 supervisor 但保留背景 session,下個 supervisor 接回
```

**使用情境大綱**
agent view 除了 Space / Enter / ← 那幾顆,還有派發、切換、改名、過濾一整套快捷鍵;daemon 子命令則讓你在 supervisor 卡住時重啟它而不丟掉背景 session。

**使用情境範例**
你同時開了七八個背景 session,想快速跳到正在等你輸入的那批:在輸入框打 s:blocked 過濾出來,Alt+數字 直接切過去。要派一個新的順手就接進去看,用 Shift+Enter。某次 attach/peek 都回報背景服務沒回應,代表 supervisor 卡住:claude daemon stop --any --keep-workers 重啟它,背景 session 全部保留,下一個 supervisor 接回去繼續跑。

---

## 背景 session 的 worktree 隔離

**指令怎麼下(範例)**
```
# 預設行為:背景 session 改檔前,Claude 會把它移進
#   .claude/worktrees/ 底下一個隔離的 git worktree,各寫各的

# 想關掉隔離(讓背景 session 直接改工作目錄):需 v2.1.143+
# 在專案的 .claude/settings.json:
{
  "worktree": {
    "bgIsolation": "none"
  }
}

# 刪 session 與 worktree 的差別:
#   agent view 裡 Ctrl+X 兩下刪 session → 連同 Claude 建的 worktree
#     與其中未提交變更一起刪(要保留請先 commit/push)
#   claude rm <id> → 若該 worktree 有未提交變更則保留並印出路徑,讓你自己清

# 整個關掉背景 agent / agent view:
#   settings.json 設 "disableAgentView": true
#   或環境變數 CLAUDE_CODE_DISABLE_AGENT_VIEW
```

**使用情境大綱**
為了讓多個平行背景 session 能讀同一份 checkout 卻各寫各的,Claude 在背景 session 動手改檔前會先把它移進 .claude/worktrees/ 的隔離 git worktree。你可以用 worktree.bgIsolation:"none" 關掉這層隔離,或用 disableAgentView / CLAUDE_CODE_DISABLE_AGENT_VIEW 整個關掉背景 agent。

**使用情境範例**
你同時派了三個背景 session 改同一個 repo,不希望它們互相踩到工作目錄:預設的 worktree 隔離正好幫你各開一份。某個 session 跑歪了你要刪掉:在 agent view 按 Ctrl+X 兩下會連 worktree 與其中未提交變更一起刪,所以想留的東西先 commit;若改從 shell 用 claude rm,它偵測到有未提交變更會保留 worktree 並把路徑印給你,要清得自己 git worktree remove。若你的 repo 用 worktree 很不方便,就在專案 settings 設 worktree.bgIsolation 為 "none"(需 v2.1.143+),背景 session 改回直接寫工作目錄。

---

## 從 shell 直接派背景 session(claude --bg)

**指令怎麼下(範例)**
```
# 直接起一個進背景的 session(PowerShell):
claude --bg "investigate the flaky SettingsChangeDetector test"

# 指定主代理(subagent)+ 命名:
claude --agent code-reviewer --bg --name "flaky-test-fix" "address review comments on PR 1234"

# 不要 Claude、只在背景跑一條 shell 指令成為一列工作:
claude --bg --exec 'pytest -x'
```

**使用情境大綱**
不開 agent view,直接從命令列把一個任務丟到背景(由 supervisor 程序託管),適合腳本化或快速派工。

**使用情境範例**
你在寫一個排程腳本,想每次 push 後自動起一個背景 session 去處理 review 留言。你在腳本裡呼叫 claude --agent code-reviewer --bg --name pr-1234 "address review comments on PR 1234";Claude 印出 8 碼短 ID,之後可用 claude attach / claude logs / claude stop 帶這個 ID 操作它。

---

## 從 shell 管理背景 session(attach / logs / stop / respawn)

**指令怎麼下(範例)**
```
# 用啟動時印出的短 ID 操作(PowerShell):
claude attach 7c5dcf5d     # 在此 terminal 接上該 session
claude logs 7c5dcf5d       # 印出最近輸出
claude stop 7c5dcf5d       # 停止(也可用 claude kill)
claude respawn 7c5dcf5d    # 重啟、對話保留(例如換新版 binary)
claude respawn --all       # 全部重啟到新版
claude rm 7c5dcf5d         # 從清單移除
claude agents --json --all # 以 JSON 列出所有 session(可接 --cwd 過濾)
```

**使用情境大綱**
用短 ID 在 shell 對個別背景 session 做接入、看輸出、停止、重啟、移除,適合不想開 agent view 或要寫進腳本。

**使用情境範例**
Claude Code 自動更新後,daemon status 警告 supervisor 還在舊版。你不想一個個重開,直接 claude respawn --all 把所有背景 session 帶到新 binary,對話都保留。要看某個 session 跑到哪,claude logs <id> 印最近輸出就好,不必整個接進來。

---

## /background(/bg)把整個 session 丟到背景

**指令怎麼下(範例)**
```
# 在目前 session 內:
/background

# 別名:
/bg

# 丟背景前再交代一句:
/bg run the test suite and fix any failures

# 之後用 claude agents 監看
```

**使用情境大綱**
把目前這個互動 session 整個 detach 成背景 agent,釋放 terminal,讓它自己跑下去。

**使用情境範例**
你和 Claude 討論完一個重構方案,要它把整套測試跑完並修掉失敗。這會花很久,你不想佔著 terminal,於是打 /bg run the test suite and fix any failures。Claude 從存檔的對話起一個背景程序繼續做,你的 terminal 空出來開新 session 做別的;之後 claude agents 看它進度。注意:原本在跑的 subagent/monitor/背景指令不會一起轉移過去。

---

## /stop 停止背景 session

**指令怎麼下(範例)**
```
# 只在『已接入某個背景 session』時可用:
/stop

# 想離開但不停掉,改用 /exit 或按 ←
```

**使用情境大綱**
在接入(attach)某個背景 session 時把它徹底停掉;對話 transcript 與 worktree 會保留。

**使用情境範例**
你 attach 進一個背景 session,發現它在往錯的方向修,決定不要它繼續跑。打 /stop 把這個背景 session 停掉,transcript 與它建立的 worktree 仍保留下來,之後還能 claude --resume 回去看。若只是想離開讓它繼續跑,則用 /exit 或按 ←。

---

## /loop 固定間隔重複執行

**指令怎麼下(範例)**
```
/loop 5m check if the deployment finished and tell me what happened

# 間隔可放前面當 bare token(30m),或放後面當子句(every 2 hours)
# 單位:s 秒、m 分、h 時、d 天;秒會進位到分(cron 最小一分鐘)
# 7m、90m 這種非整除的會自動對齊到最近的 cron 步進並告訴你

# 等待下一輪時按 Esc 取消整個 loop
```

**使用情境大綱**
給定間隔與 prompt,Claude 轉成 cron 表達式,固定週期重跑同一個 prompt,適合 session 開著時輪詢。

**使用情境範例**
你按下部署後想顧著它但不想自己一直刷。打 /loop 5m check if the deployment finished and tell me what happened,Claude 每 5 分鐘檢查一次並回報,部署完成或出錯時你就會看到。不想等了就在它等待下一輪時按 Esc 結束。注意:固定間隔的 loop 會一直跑到你停掉或滿 7 天自動到期。

---

## /loop 自我調速(省略間隔)

**指令怎麼下(範例)**
```
/loop check whether CI passed and address any review comments

# 省略間隔 = Claude 每輪自己決定下次間隔(1 分鐘到 1 小時)
# 忙時(build 快好、PR 活躍)等短一點;沒事就等久一點
# 它可能改用 Monitor 工具直接背景監看,更省 token
# Bedrock/Vertex/Foundry 上沒給間隔則固定每 10 分鐘
```

**使用情境大綱**
只給 prompt 不給間隔,Claude 依觀察到的狀況動態決定每輪等多久,任務確定完成時還能自己結束 loop。

**使用情境範例**
你開了一個 PR,想讓 Claude 顧著 CI 和 review 留言。打 /loop check whether CI passed and address any review comments。PR 剛推、CI 在跑時它檢查得密一點;CI 綠了、留言也清完、PR 安靜下來後它把間隔拉長,甚至在事情都做完時自己不再排下一輪。每輪結尾會印出它選的間隔與理由。

---

## /loop 內建維護任務 / loop.md(省略 prompt)

**指令怎麼下(範例)**
```
# 完全不帶參數:跑內建維護 prompt(或你的 loop.md),動態調速
/loop

# 帶間隔但不帶 prompt:固定間隔跑維護 prompt
/loop 15m

# 自訂預設:在專案或使用者層寫 loop.md(專案優先)
#   .claude/loop.md   (專案層,優先)
#   ~/.claude/loop.md (使用者層)
# 內容就當成你會打進 /loop 的 prompt 直接寫(純 Markdown,上限 25000 bytes)
```

**使用情境大綱**
不給 prompt 時,Claude 跑內建維護流程(接續未完工作、顧 PR 的 review/CI/衝突、有空做清理),或改用你 loop.md 裡的自訂預設。

**使用情境範例**
你想讓某條 release 分支一直保持健康。在專案放一個 .claude/loop.md,寫「檢查 release/next 的 PR:CI 紅就抓失敗 log 診斷並推最小修正;有新 review 留言就逐條處理並結束 thread;都綠且安靜就用一行說明現況」。之後只要打 /loop,Claude 就照這份指示循環;邊跑邊改 loop.md,下一輪就生效。

---

## /loop 重複執行某個 slash 指令

**指令怎麼下(範例)**
```
# 把另一個指令/skill 當成 prompt,每輪重跑:
/loop 20m /review-pr 1234

# 例如每 15 分鐘重跑一個自訂 skill:
/loop 15m /babysit-prs
```

**使用情境大綱**
/loop 的 prompt 位置可以放另一個 slash 指令或自訂 skill,讓它週期性重跑,把常用工作流包成 skill 反覆觸發。

**使用情境範例**
你有一個自訂 skill /review-pr 會跑團隊的 PR 檢查清單。趁這個 PR 還在迭代,你打 /loop 20m /review-pr 1234,讓它每 20 分鐘重跑一次該 skill,持續盯著這個 PR 的新 commit 與留言,不必每次手打整段 prompt。

---

## 一次性提醒 / 排程(自然語言,單發 cron)

**指令怎麼下(範例)**
```
# 用自然語言描述,不用 /loop,Claude 會排一個單發、跑完自刪的任務:
remind me at 3pm to push the release branch

in 45 minutes, check whether the integration tests passed

# Claude 會把時間釘到某分某時(cron 表達式)並確認何時觸發
# 想精準避開 jitter,挑非 :00/:30 的分鐘
```

**使用情境大綱**
在 session 內排一個只觸發一次的提醒或檢查,時間到了在你的回合之間插話,跑完自動刪除。

**使用情境範例**
你正在做別的事,但 15:00 要記得把 release 分支 push 出去。直接打 remind me at 3pm to push the release branch,Claude 排一個單發任務並確認觸發時間。到點時它在你回合之間提醒你。注意這類任務只在 Claude Code 開著且閒置時才會觸發,關掉 terminal 就不會響。

---

## Cron 排程工具與表達式(CronCreate/List/Delete)

**指令怎麼下(範例)**
```
# 用自然語言操作即可,Claude 底層呼叫 CronCreate/CronList/CronDelete:
what scheduled tasks do I have?
cancel the deploy check job

# CronCreate 吃標準 5 欄 cron:minute hour day-of-month month day-of-week
#   */5 * * * *   每 5 分鐘
#   0 9 * * 1-5   週一到週五早上 9 點(本地時區)
#   3 9 * * *     每天 9:03(避開 :00 的 jitter)
# 每個任務有 8 碼 ID;一個 session 最多 50 個
# 整個關掉排程器(PowerShell):$env:CLAUDE_CODE_DISABLE_CRON = "1"
```

**使用情境大綱**
session 內排程的底層機制:用 5 欄 cron 表達式建立週期/單發任務、列出、依 ID 取消;times 以本地時區解讀,有 7 天到期與 jitter 規則。

**使用情境範例**
你前面排了好幾個 /loop 與提醒,想盤點一下。打 what scheduled tasks do I have?,Claude 用 CronList 列出每個任務的 8 碼 ID、cron 排程與 prompt;看到一個沒用的部署檢查,說 cancel the deploy check job 它就用 CronDelete 砍掉。若整台機器都不想要 session 排程,啟動前設 $env:CLAUDE_CODE_DISABLE_CRON = "1"。

---

## 三種排程方式怎麼選(Cloud routines / Desktop scheduled tasks / /loop)

**指令怎麼下(範例)**
```
# Cloud routines(雲端):/schedule 建立,或上 claude.ai/code/routines
/schedule daily PR review at 9am

# Desktop scheduled tasks(本機,Claude Code Desktop):
# 在 Desktop app 側欄 Routines → New routine → 選 Local,設 prompt / 資料夾 / 排程;
# 也可在任何 session 用自然語言請 Claude 建,例如:
set up a daily code review that runs every morning at 9am

# /loop(本機,session 內輪詢):
/loop 5m check if the deployment finished
```

**使用情境大綱**
Claude Code 有三條排程路線,差別在「跑在哪」「機器要不要開著」「session 要不要開著」「最小間隔」:

| 項目 | Cloud routines | Desktop scheduled tasks | /loop |
| :--- | :--- | :--- | :--- |
| 跑在哪 | Anthropic 雲端 | 你的機器(Desktop app) | 你的機器 |
| 機器要開著嗎 | 不用 | 要 | 要 |
| session 要開著嗎 | 不用 | 不用 | 要 |
| 可存取本機檔 | 否(雲端是全新 clone) | 是 | 是 |
| 最小間隔 | 1 小時 | 1 分鐘 | 1 分鐘 |
| 重啟後是否保留 | 是 | 是 | --resume 且未過期才還原 |

簡記:要「機器關著也照跑」用 Cloud;要「跑在本機、能讀本機檔與工具」用 Desktop;要「session 開著時快速輪詢」用 /loop。

**使用情境範例**
你想每天早上自動 review PR、而且筆電關著也要跑:用 Cloud routine。你想每小時跑一次本機整合測試、要直接讀本機未提交的工作目錄:用 Desktop scheduled task(在 Desktop app 設 Local routine,或請 Claude「每 6 小時跑一次所有測試」),它只在 app 開著且電腦醒著時觸發,最小可到 1 分鐘。你只是按下部署後想顧著它、人就坐在這個 session 前:用 /loop 輪詢最省事。

---

## /schedule 建立雲端排程 routine

**指令怎麼下(範例)**
```
# 對話式建立:
/schedule

# 直接帶描述建立週期 routine:
/schedule daily PR review at 9am

# 別名:
/routines

# 註:CLI 的 /schedule 只建『排程』trigger;API/GitHub trigger 要到
# claude.ai/code/routines 網頁加。最小間隔 1 小時。
# 需要 claude.ai 訂閱登入。下列任一情況會讓 /schedule 隱藏、變成 Unknown command:
#   1. 用 Console API key 或 Bedrock / Vertex / Foundry 登入(ANTHROPIC_API_KEY、
#      ANTHROPIC_AUTH_TOKEN、settings.json 的 apiKeyHelper 會蓋過 claude.ai 登入,要先移除)
#   2. 設了 DISABLE_TELEMETRY、DO_NOT_TRACK、CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC
#      或 DISABLE_GROWTHBOOK 任一(這些會關掉 feature-flag 擷取,/schedule 依賴它)
#   3. 在 Claude Code on the web session 裡(改用網頁 UI 管理)
#   4. CLI 版本低於 v2.1.81(請 claude update)
```

**使用情境大綱**
建立在 Anthropic 雲端基礎設施上、依 cron 排程執行的 routine,機器關機也照跑,不需開著 session。

**使用情境範例**
你想要每天早上自動 review 開著的 PR,即使筆電關著也要跑。打 /schedule daily PR review at 9am,Claude 走一遍跟網頁表單一樣的設定(prompt、repo、環境、connectors),存成 routine 到你的 claude.ai 帳號。之後每天它在雲端開一個全新 session 執行,你可在 claude.ai/code/routines 看每次的 run 與產出的 PR。

---

## /schedule 一次性雲端執行(單發 routine)

**指令怎麼下(範例)**
```
# 用自然語言描述未來時間,Claude 解析後確認絕對時間戳再存:
/schedule tomorrow at 9am, summarize yesterday's merged PRs

/schedule in 2 weeks, open a cleanup PR that removes the feature flag

# 觸發一次後自動停用,網頁標記為 Ran;單發不計入每日 routine run 上限
```

**使用情境大綱**
排一個只在未來某個時間點觸發一次的雲端 routine,適合提醒、rollout 後開清理 PR、上游變更落地後接續任務。

**使用情境範例**
你剛上線一個 feature flag,計畫兩週後移除。打 /schedule in 2 weeks, open a cleanup PR that removes the feature flag,Claude 確認絕對時間後存成單發 routine。兩週後它在雲端自動跑一次、開出移除 flag 的清理 PR,然後自我停用。單發不吃每日 routine 配額,只用一般訂閱額度。

---

## /schedule 管理既有 routine(list / update / run)

**指令怎麼下(範例)**
```
/schedule list      # 列出所有 routine
/schedule update    # 修改某個 routine(含設自訂 cron 間隔、改 connectors)
/schedule run       # 立刻觸發某個 routine 跑一次

# 想要『每兩小時』『每月一號』這種自訂間隔:網頁先挑最接近的 preset,
# 再用 /schedule update 在 CLI 設精確 cron(最小 1 小時,更頻繁會被拒)
```

**使用情境大綱**
從 CLI 列出、修改、立即執行既有的雲端 routine,也是設定自訂 cron 間隔的入口。

**使用情境範例**
你之前用網頁 preset 建了一個 daily routine,現在想改成每兩小時跑。網頁只有 hourly/daily 等 preset,於是你在 CLI 打 /schedule update 把它的 cron 改成精確表達式。改完想馬上驗證,/schedule run 立刻觸發一次,不用等到下個排程時間。平時用 /schedule list 盤點手上有哪些 routine。

---

## Routine API trigger(HTTP POST /fire)

**指令怎麼下(範例)**
```
# 先在 claude.ai/code/routines 網頁幫 routine 加 API trigger 並產 token
# 然後用 bearer token POST 到該 routine 的 /fire 端點(PowerShell 用 curl.exe):
curl.exe -X POST https://api.anthropic.com/v1/claude_code/routines/trig_01ABC.../fire `
  -H "Authorization: Bearer sk-ant-oat01-xxxxx" `
  -H "anthropic-beta: experimental-cc-routine-2026-04-01" `
  -H "anthropic-version: 2023-06-01" `
  -H "Content-Type: application/json" `
  -d '{"text": "Sentry alert SEN-4521 fired in prod. Stack trace attached."}'
# 回傳新 session 的 id 與 URL;text 欄位是給這次 run 的自由文字情境
```

**使用情境大綱**
替 routine 開一個專屬 HTTP 端點,任何能發認證請求的系統(告警、部署 pipeline、內部工具)都能按需觸發,並夾帶這次 run 的情境文字。

**使用情境範例**
你的監控系統在錯誤率破閾值時呼叫某 routine 的 /fire 端點,把告警內容放進 text。Routine 在雲端開新 session,拉出 stack trace、對照近期 commit,開一個含建議修法的 draft PR 並回連告警。On-call 直接 review PR,不必從空白 terminal 開始。API trigger 目前只能在網頁加,CLI 不能建/撤 token。

---

## Routine GitHub event trigger

**指令怎麼下(範例)**
```
# 在 claude.ai/code/routines 編輯 routine → Select a trigger → GitHub event
# 需安裝 Claude GitHub App(setup 會提示);CLI 無法設 GitHub trigger
# 可選事件:Pull request(opened/closed/labeled/synchronized...)、Release
# 可加 filter(作者/標題/標籤/base/head 分支/draft/merged;含 regex)
# 例:pull_request.opened + is draft = false → 只在 PR ready 時跑

# 註:/web-setup 只給 clone 權限,不會裝 GitHub App、不會啟用 webhook
```

**使用情境大綱**
讓 routine 在連結 repo 發生 PR 或 Release 事件時自動在雲端起 session,每個符合的事件各開一個獨立 session。

**使用情境範例**
你想對每個新開的 PR 自動套團隊 review 清單。在網頁幫 routine 加 GitHub trigger,事件選 pull_request.opened,filter 設 is draft = false 只跑非草稿。之後每當有人開非草稿 PR,routine 就在雲端起 session 留下 security/performance/style 的 inline 留言加一則總結,讓人類 reviewer 專注在設計。

---

## /goal 條件式持續執行(達標才停)

**指令怎麼下(範例)**
```
/goal all tests pass and the build is green

# 無參數:顯示目前(或最近達成)的 goal
/goal

# 提前清除:clear / stop / off / reset / none / cancel
/goal clear
```

**使用情境大綱**
和 /loop 的『按間隔重跑』不同,/goal 讓 Claude 一回合接一回合持續工作,直到指定條件達成才停。

**使用情境範例**
你要 Claude 把測試全部修綠,但不確定要幾輪。比起用 /loop 定時輪詢,你打 /goal all tests pass and the build is green,Claude 就持續改 code、跑測試、再改,turn 接 turn 直到測試全過、build 綠了才自動停。中途想喊停就 /goal clear。

---

## /goal 進階:非互動跑、resume 還原、評估機制

**指令怎麼下(範例)**
```
# 非互動模式:用 -p 帶 /goal,一次叫起就跑到條件達成(PowerShell):
claude -p "/goal CHANGELOG.md has an entry for every PR merged this week"
# 中途要停:按 Ctrl+C 中斷這個非互動 goal

# 無參數:顯示目前(或最近達成)goal 的 turns、tokens、執行時間、評估理由
/goal

# 想限制跑多久,把上限寫進 condition 本身:
/goal all tests pass, or stop after 20 turns
```

**使用情境大綱**
/goal 本質是一個 session 範圍的 prompt-based Stop hook:每回合結束,由設定的小快模型(預設 Haiku)拿 condition 加上目前對話判斷是否達標,「否」就帶著理由再起一回合,「是」就清除 goal。它不會自己跑指令或讀檔,只能就 Claude 已在對話裡呈現的內容判斷,所以 condition 要寫成 Claude 的輸出能證明的東西。一個 session 同時只能有一個 active goal;condition 上限 4000 字元。

**使用情境範例**
你想把產生 CHANGELOG 這件事丟進腳本一次跑完,不想守著互動視窗:用 claude -p "/goal ...",它在單一次叫起裡把整個 loop 跑到條件達成,要中斷就 Ctrl+C。若 goal 還 active 時 session 就結束了,下次用 --resume 或 --continue 回來會把這個 active goal 還原,condition 照舊,但 turn 數、計時、token 基準都會歸零重算(已達成或已清除的 goal 不會還原)。想知道現在跑到哪,/goal 不帶參數會印出 turns、tokens、跑多久與評估器最近一次的理由。注意:設了 disableAllHooks(任一層級)或在 managed settings 設了 allowManagedHooksOnly 時,/goal 會被停用並告訴你原因。
