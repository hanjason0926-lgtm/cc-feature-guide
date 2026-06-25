# Workflow 多代理編排

## 啟用前提:最低版本與可用方案

**指令怎麼下(範例)**
```
# 確認版本(需 v2.1.154 以上,PowerShell):
claude --version

# Pro 方案:在 /config 的 Dynamic workflows 那一列開啟才會出現
/config
```

**使用情境大綱**
Dynamic workflows 需要 Claude Code v2.1.154 以上,且適用於所有付費方案,以及 Anthropic API、Amazon Bedrock、Google Cloud Vertex AI、Microsoft Foundry。Pro 方案預設沒開,要先到 /config 的 Dynamic workflows 那一列打開才用得到;Max、Team、Enterprise 直接可用。

**使用情境範例**
你是 Pro 方案,打了 `ultracode: ...` 卻沒反應。先 `claude --version` 確認在 v2.1.154 以上,再打 `/config` 找到 Dynamic workflows 那一列把它開起來,之後 ultracode 關鍵字與 /deep-research 就會生效。若你是走 Bedrock 或 Vertex 的企業環境,同樣支援,不必額外切供應商。

---

## ultracode 關鍵字(單次觸發 workflow)

**指令怎麼下(範例)**
```
ultracode: audit every API endpoint under src/routes/ for missing auth checks

# 也可以用自然語言,效果相同:
use a workflow to review all of src/routes/ for missing auth checks
run a workflow to migrate these 500 files to the new API

# 不想觸發時:游標停在被 highlight 的關鍵字後按 Alt+W(Windows/Linux)取消
# 注意:v2.1.160 之前的字面關鍵字是 workflow,自然語言兩個版本都通
```

**使用情境大綱**
在單一 prompt 裡放入 ultracode 關鍵字(或直接說 use a workflow),讓 Claude 針對「這一個任務」寫出 orchestration 腳本、fan-out 多個 subagent,而不用改整個 session 的 effort 等級。

**使用情境範例**
你要一次掃描整個 src/routes/ 底下幾十個 API endpoint 有沒有漏掉權限檢查。直接在對話打 `ultracode: audit every API endpoint under src/routes/ for missing auth checks`。Claude 會把關鍵字 highlight 起來,寫一支腳本把每個 endpoint 分派給獨立 subagent 平行檢查,背景跑完後回給你一份彙整清單,而不是逐檔在你的主對話裡塞滿檔案內容。跑完滿意的話可以存成自己的指令重複用。

---

## /effort ultracode(整個 session 自動編排)

**指令怎麼下(範例)**
```
/effort ultracode

# 用完想回到一般工作:
/effort high
```

**使用情境大綱**
把 session 的 effort 設成 ultracode,等於 xhigh 推理強度 + 自動 workflow 編排。開啟後 Claude 會替每個有份量的任務自己決定要不要寫 workflow,不用你每次喊。只在 xhigh 可用的模型上出現於 /effort 選單。

**使用情境範例**
你接下來一兩個小時要做一個大型重構:先理解程式碼、再改動、最後驗證。打 `/effort ultracode` 後,單一一句需求就可能被 Claude 拆成連續好幾個 workflow(一個理解、一個改、一個驗證)。代價是每個任務都更耗 token、更慢,所以收尾回到例行工作時記得 `/effort high` 降回來。ultracode 只在當前 session 有效,新開 session 會重置。

---

## /workflows(監看與管理執行中的 workflow)

**指令怎麼下(範例)**
```
/workflows

# 進到 progress view 後的操作鍵:
# ↑/↓ 選 phase 或 agent;Enter 或 → 鑽進去看 prompt/工具呼叫/結果
# j/k 在 agent 細節內容過長時上下捲動
# f 依狀態篩選選中 phase 的 agent 清單,再按一次循環切換(v2.1.186 起)
# p 暫停或續跑;x 停掉選中的 agent(焦點在整個 run 時停整個 workflow)
# r 重啟卡住的 agent;s 把這次的腳本存成指令;Esc 退一層

# 不進 /workflows 也能監看:輸入框下方的 task panel 會出現一行進度摘要
#   ↓ 把焦點移到 task panel;Enter 展開
```

**使用情境大綱**
workflow 在背景跑,session 仍可操作。用 /workflows 列出執行中與已完成的 run,選一個進 progress view 看每個 phase 的 agent 數、token 用量、耗時,並可暫停、停掉單一 agent、重啟卡住的 agent。agent 細節太長時用 j/k 捲動,phase 內 agent 太多時用 f 依狀態篩選(v2.1.186 起)。不想開 /workflows 也行:輸入框下方的 task panel 會顯示一行進度摘要,按 ↓ 聚焦、Enter 展開即可監看。

**使用情境範例**
你跑了一個跨整個 repo 的 bug sweep,想盯著花費。打 `/workflows`,用方向鍵選那個 run 按 Enter,看到它分成幾個 phase、每個 phase 幾個 agent、各用了多少 token。某個 agent 的輸出很長,用 j/k 捲動細看;phase 裡 agent 太多,按 f 只留下還在跑或失敗的 agent。發現某個 agent 卡住就按 x 停它、或按 r 重啟;覺得整體 token 燒太兇就把焦點移到整個 run 按 x 直接停掉,已完成的 agent 結果不會白費。平常不想一直開 progress view,就看輸入框下方 task panel 那行摘要,需要細節時按 ↓ 聚焦再 Enter 展開。

---

## /deep-research(內建 workflow)

**指令怎麼下(範例)**
```
/deep-research What changed in the Node.js permission model between v20 and v22?

# 需要 WebSearch 工具可用;會跳出 workflow 授權提示,選 Yes 才會開跑
```

**使用情境大綱**
Claude Code 內建的 workflow 指令,把一個問題從多個角度 fan-out 成多組網路搜尋,抓來源、彼此交叉查核、對每條主張投票,最後產出一份附引用的報告,並把通不過交叉查核的主張濾掉。

**使用情境範例**
你要查「Node v20 到 v22 的 permission model 改了什麼」,不想自己開十幾個分頁。打 `/deep-research What changed in the Node.js permission model between v20 and v22?`,授權後它在背景 fan-out 多角度搜尋、抓網頁互相比對,過程中你 session 還能繼續做別的事。跑完直接在對話收到一份每條結論都標明來源、且已剔除站不住腳說法的報告。

---

## 啟動前的互動式授權流程

**指令怎麼下(範例)**
```
# 觸發 workflow 後,CLI 會先列出 planned phases,並提供這幾個選項:
#   Yes, run it                                            → 直接開跑
#   Yes, and don't ask again for <name> in <path>          → 開跑,且本專案這支 workflow 之後不再問
#   View raw script                                        → 先看腳本再決定
#   No                                                     → 取消
#
# 決定前的兩個操作鍵:
#   Ctrl+G  在你的編輯器打開腳本
#   Tab     在開跑前調整 prompt
```

**使用情境大綱**
在 CLI 觸發 workflow 後,開跑前會跳出一張授權卡,先把 Claude 規劃的 phases 列給你看,再讓你選 Yes 開跑、選「don't ask again」記住這支 workflow、或先 View raw script 看內容。是否會看到這個提示取決於你的 permission mode:Default 與 accept edits 每次都問(除非你對該 workflow 勾過不再問);Auto 只在第一次啟動時問,任何 Yes 會把同意寫進 user settings 之後不再問,且 ultracode 開著時整個略過;Bypass permissions、claude -p、Agent SDK 則完全不問,直接開跑。

**使用情境範例**
你打了 `ultracode: audit every API endpoint under src/routes/ for missing auth checks`,CLI 跳出授權卡列出 phases。你想先確認 Claude 寫了什麼,按 Ctrl+G 在編輯器打開腳本讀一遍,覺得 prompt 想再補一句,回到卡片按 Tab 調整 prompt,然後選 Yes, run it 開跑。這支 review 你每條分支都會跑,於是改選 Yes, and don't ask again for ... in ...,本專案之後直接開跑不再問。若你平常切在 Bypass permissions 或在 CI 用 claude -p,根本不會看到這張卡,tool 呼叫照你設定的權限規則走。

---

## 子代理的執行權限(與 session 模式無關)

**指令怎麼下(範例)**
```
# 不是指令,是 runtime 的權限規則,設計任務時心裡有數即可:
#   workflow 生出的 subagent 一律跑 acceptEdits
#   subagent 繼承你的 tool allowlist
#   檔案編輯自動核准(不會中途問你)
#   不在 allowlist 的 shell 指令 / web fetch / MCP 工具,仍可能中途跳提示
#
# 你的 permission mode 只控制「啟動前那張授權卡」,不影響 subagent 的執行權限
# 長 run 避免中途卡權限:先把 agent 會用到的指令加進 allowlist 再開跑
```

**使用情境大綱**
workflow 生出來的 subagent,不論你 session 當下是哪個 permission mode,一律以 acceptEdits 模式執行,並繼承你的 tool allowlist。檔案編輯會自動核准不打斷你;但若 agent 要跑的 shell 指令、web fetch 或 MCP 工具不在 allowlist 裡,仍可能在 run 中途跳出提示。session 的 permission mode 只決定啟動前那張授權卡會不會出現,跟 subagent 的執行權限是兩回事。

**使用情境範例**
你在 Default 模式下開了一個跨 repo 的 migration workflow,期間 subagent 改了上百個檔案都沒打斷你,因為它們跑在 acceptEdits、檔案編輯自動核准。但其中一個 phase 要跑 `npm run codemod`,而這個指令不在你的 allowlist,run 就在那裡停下來等你授權。為避免長 run 中途被卡,開跑前先把 agent 會用到的 shell 指令(以及需要的 web/MCP 工具)加進 allowlist,讓整個 run 一路跑到底。

---

## 存檔 workflow 重複使用(/workflows 按 s)

**指令怎麼下(範例)**
```
# 在 /workflows 的 progress view 選中該 run,按 s
# 存檔對話框用 Tab 切兩個位置:
#   .claude/workflows/      → 跟著 repo 走,clone 的人都有
#   ~/.claude/workflows/    → 自己每個專案都能用,只有你看得到
# 按 Enter 存檔,之後就能用 /<name> 叫出來

# 之後執行(可帶參數):
/triage-issues on issues 1024, 1025, and 1030
```

**使用情境大綱**
當 Claude 為某個你會重複做的任務寫出滿意的 workflow,可把那次 run 的腳本存成指令,之後每次都跑同一套編排。存到專案或個人目錄,出現在 / autocomplete 裡,和內建指令並列。

**使用情境範例**
你每次切到新分支都要跑同一套 review。第一次讓 Claude 寫好 workflow、跑出滿意結果後,進 `/workflows` 選該 run 按 s,Tab 選 `.claude/workflows/` 存進 repo,團隊 clone 都拿得到。之後做 issue 分流時打 `Run /triage-issues on issues 1024, 1025, and 1030`,Claude 把 issue 清單當結構化資料丟給腳本的 args 全域變數,腳本直接對它跑陣列方法,不用每次改腳本。

---

## 讓 Claude 把現有 orchestrator 改寫成 workflow

**指令怎麼下(範例)**
```
# 在對話裡指給 Claude 看,例如:
I have a folder of subagent prompts in ./agents/ that fans work out.
Write a workflow that does the same thing as a single rerunnable script.

# 或指向一個既有的 skill:
turn the skill in .claude/skills/audit/ into a dynamic workflow
```

**使用情境大綱**
如果你已經有別種方式做的編排(一整包 subagent prompt、或一個會 fan-out 的 skill),可以把它指給 Claude,要求寫出一支做同樣事情的 workflow 腳本,把 turn-by-turn 的判斷固化成可重跑的程式。

**使用情境範例**
你之前用一個資料夾裝了十幾個 subagent prompt 手動 fan-out 做程式碼審查,管理很零散。直接跟 Claude 說 `I have a folder of subagent prompts in ./agents/ that fans work out. Write a workflow that does the same thing as a single rerunnable script.`,Claude 讀完後寫出一支把 loop、分支、彙整都寫進程式的 workflow,中間結果留在腳本變數裡,你的 context 只收到最終答案,而且整套編排變成可讀、可 diff、可重跑的腳本。

---

## fan-out → reduce → synthesize 模式

**指令怎麼下(範例)**
```
# 用自然語言描述任務的形狀,讓 Claude 寫成這個模式的腳本:
ultracode: for each service under packages/, have one agent find all
deprecated API calls, then reduce the per-service findings into a single
list, then have a final agent write a migration plan from that list
```

**使用情境大綱**
Dynamic workflow 最通用的形狀:先把工作 fan-out 給多個獨立 agent 平行做,再把各自結果 reduce 成一份,最後交給一個 agent synthesize 出最終產物。腳本持有 loop 與中間結果,Claude 的 context 只留最終答案。

**使用情境範例**
monorepo 有幾十個 package 要找出所有 deprecated API 呼叫並出一份遷移計畫。你描述任務的形狀(每個 package 一個 agent 找、彙整、再寫計畫),Claude 寫出 fan-out(每 package 一個 subagent 平行掃)→ reduce(把各 package 的發現合成一份清單)→ synthesize(最後一個 agent 根據清單寫遷移計畫)的腳本。整批跑在背景,你只收到最終的合併清單與計畫。

---

## 對抗式交叉查核(workflow 的品質模式)

**指令怎麼下(範例)**
```
# 在描述任務時要求 agent 互相 review,Claude 會把它寫進腳本:
ultracode: research whether our caching layer can cause stale reads.
Have independent agents investigate from different angles, then have them
adversarially review each other's findings before reporting only what survives
```

**使用情境大綱**
Workflow 不只是跑更多 agent,還能套用可重複的品質模式:讓多個獨立 agent 對彼此的發現做對抗式 review、或從多個角度各自起草一個方案再互相權衡,得到比單次直跑更可信的結果。

**使用情境範例**
你要判斷 caching layer 會不會造成 stale read,這種結論不能只信一個 agent。你要求多個獨立 agent 從不同角度查、再彼此對抗式 review。Claude 寫出的 workflow 會讓各 agent 先各自調查,然後互相挑對方論點的毛病,只把通過交叉查核的結論回報給你,等於 /deep-research 對網路來源做的事,套用到你自己的程式碼問題上。

---

## 在 claude -p / Agent SDK 裡跑 workflow(無互動授權)

**指令怎麼下(範例)**
```
# headless 模式沒有人可以按授權,tool 呼叫直接照你設定的權限規則走
claude -p "ultracode: audit all routes under src/ for missing auth checks" --allowedTools "Read,Grep,Bash"

# 長 run 建議先把 agent 需要的指令加進 allowlist,避免中途卡權限
# 背景 subagent/workflow 不受 -p 結束時 5 秒 grace 限制,-p 會等它跑完
# 等待上限預設 10 分鐘,可用環境變數調整(PowerShell):
$env:CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS = "0"   # 0 = 不設上限
```

**使用情境大綱**
在非互動 / CI 情境用 claude -p 觸發 workflow。因為沒有人能回應授權提示,workflow 直接開跑、tool 呼叫照設定的權限規則執行;-p 會等背景的 workflow/subagent 跑完才結束(預設上限 10 分鐘)。

**使用情境範例**
你想把權限稽核排進 CI。在 pipeline 裡跑 `claude -p "ultracode: audit all routes under src/ for missing auth checks" --allowedTools "Read,Grep,Bash"`。因為是 -p,workflow 不會跳授權直接開跑,且 -p 會等整個背景 workflow 完成才返回。若 agent 多、跑超過預設 10 分鐘,在 PowerShell 先設 `$env:CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS = "0"` 讓它無上限等到結束。記得把 agent 會用到的 shell 指令先加進 allowlist,否則中途遇到沒授權的指令會中止。

---

## 腳本式 fan-out:用 PowerShell 迴圈批次跑多個 claude -p

**指令怎麼下(範例)**
```
# 自己用 shell 把工作 fan-out 給多個 headless claude 實例(PowerShell)
$files = Get-ChildItem -Recurse -Filter *.py D:\git_project\src
foreach ($f in $files) {
  claude --bare -p "summarize the responsibilities of this file: $($f.FullName)" --allowedTools "Read" --output-format json | Out-File -Append -Encoding utf8 D:\git_project\summaries.jsonl
}

# 抓單次呼叫的成本/結果欄位(json 輸出含 total_cost_usd、result、session_id)
claude -p "Summarize this project" --output-format json   # 之後用 jq 取 .result
```

**使用情境大綱**
不靠內建 workflow,直接用 shell 腳本把工作 fan-out 給多個 claude -p 實例(每檔/每項一個),用 --output-format json 收結構化結果。適合 CI、batch、pre-commit 等需要每台機器結果一致的場景,搭配 --bare 跳過本機自動載入的 hooks/skills/MCP。

**使用情境範例**
你要替 src 底下每個 Python 檔產一行職責摘要,塞進一份 jsonl 當文件。用 PowerShell `foreach` 跑上面那段:每個檔呼叫一次 `claude --bare -p`,--bare 確保不被別人 ~/.claude 的 hook 或專案 .mcp.json 影響、每台機器結果一致,--output-format json 讓你能用 jq 取 .result 與 .total_cost_usd 追成本。這是你自己持有 loop 的 fan-out,跟讓 Claude 寫 orchestration 腳本的 dynamic workflow 是兩條路。

---

## 管理 run:暫停、續跑、看腳本檔

**指令怎麼下(範例)**
```
# 暫停/續跑:/workflows 選中 run 按 p(或請 Claude 用同一支腳本重啟)
# 已完成的 agent 會回傳快取結果,其餘 live 重跑;限同一個 session 內

# 每次 run 的腳本都寫在 session 目錄底下(可請 Claude 給你路徑):
# ~/.claude/projects/<...>/  下的腳本檔
# 可打開讀 Claude 寫的編排、跟前一次 diff、或改完叫 Claude 從改過的版本重跑
```

**使用情境大綱**
Run 啟動後可從 /workflows 暫停與續跑;續跑時已完成的 agent 回傳快取、其餘 live 跑,但僅限同一 session。每次 run 的腳本會寫成檔案存在 session 目錄,可讀、可 diff、可改後重跑。

**使用情境範例**
一個大型 migration workflow 跑到一半你想先確認方向,進 `/workflows` 選它按 p 暫停;檢查完按 p 續跑,前面跑完的 agent 直接吃快取不重跑。你也想看看 Claude 到底怎麼編排的,就請 Claude 給你這次 run 的腳本路徑(在 ~/.claude/projects/ 底下),打開讀、跟上一版 diff,改幾行後叫 Claude 從你改過的版本重新啟動。注意:中途離開 Claude Code 再進來,workflow 會從頭重跑而非接續。

---

## workflow 的並發與規模上限

**指令怎麼下(範例)**
```
# 這些是 runtime 的硬限制,不是指令,描述任務時心裡有數即可:
#   同時最多 16 個 agent(CPU 核心少的機器更少)
#   單次 run 最多 1000 個 agent(防止暴衝迴圈)
#   超出的呼叫自動排隊

# 控成本:先在小範圍試跑(一個目錄、一個窄問題)再放大
# 大 run 前先確認模型,routine 工作慣用小模型的話跑大任務前用 /model 檢查
```

**使用情境大綱**
Dynamic workflow runtime 的行為上限:同時最多 16 個 agent、單次 run 累計上限 1000 個 agent、超出自動排隊;workflow 本身不能直接碰檔案系統或 shell,由 agent 去讀寫與執行,腳本只負責協調。理解這些有助於估成本與設計任務。

**使用情境範例**
你想對一個上千檔的 repo 一次 fan-out 1000 個 subagent 做 audit。知道上限後就不會期待真的 1000 個同時跑:runtime 同時最多 16 個、其餘排隊,累計 1000 個封頂避免暴衝。為了估花費,先只對一個目錄試跑、在 /workflows 看每個 agent 的 token,再決定要不要放大到整個 repo;若你平常切小模型省錢,大 run 前先 /model 確認,因為每個 agent 預設用 session 的模型。

---

## Workflows 與 Agent Teams 的差異(選型)

**指令怎麼下(範例)**
```
# 不是指令,是選型判準。誰持有 plan 是關鍵:
#   Agent Teams:lead agent 逐回合決定派什麼,teammate 共用一份 task list、可互相傳訊;少數長時間 peer;實驗性、預設關閉
#   Workflows:腳本持有 loop/分支/中間結果;數十到數百 agent;中間結果在腳本變數;整套編排可重跑
# 開啟/關閉 workflow:
/config                      # Dynamic workflows 那一列切換(Pro 在此開啟)
# 或 ~/.claude/settings.json: "disableWorkflows": true
# 或環境變數(PowerShell): $env:CLAUDE_CODE_DISABLE_WORKFLOWS = "1"
```

**使用情境大綱**
釐清何時用 workflow、何時用 agent team。差別在「誰持有 plan」:agent team 由 lead agent 逐回合判斷、teammate 共用 task list 並互相傳訊,適合少數需要彼此溝通的長任務;workflow 把 plan 寫進腳本,適合數十到數百個、不需互相溝通、且要可重跑或要交叉查核的大批工作。

**使用情境範例**
情況 A:你要一個 lead 把一個功能拆成幾塊、分給三四個會互相對話、共用 task list 的長時間 peer 協作,且彼此要保持同步,選 Agent Teams(實驗性、預設關閉,要先開)。情況 B:你要對 500 個檔做同一種 migration、或要一個結論被多個 agent 交叉查核過,工作量超過幾個 subagent 能協調、且你希望整套編排存成腳本下次照跑,選 Workflows。簡記:要 worker 互相溝通且少量長跑 → teams;要大規模 fan-out、可重跑、要交叉驗證 → workflows。若整個組織不想用,在 managed settings 設 `"disableWorkflows": true`。
