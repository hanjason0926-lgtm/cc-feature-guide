# Agent Teams 多隊友協作

## 啟用 Agent Teams 實驗功能(CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS)

**指令怎麼下(範例)**
```
# 方法一:在 settings.json 設定(建議,永久生效)
# 編輯 ~/.claude/settings.json,加入 env 區塊:
{
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"
  }
}

# 方法二:PowerShell 當下 session 暫時啟用(只對接下來啟動的 claude 有效)
$env:CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS = "1"
claude

# 方法三:PowerShell 永久寫進使用者環境變數(之後新開的視窗都生效)
[Environment]::SetEnvironmentVariable("CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS", "1", "User")
```

**使用情境大綱**
Agent Teams 預設關閉,屬實驗功能,必須先設定環境變數 CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1 才會啟用;沒設定時 Claude 不會建立隊伍、不寫隊伍目錄、也不會提議或產生隊友。

**使用情境範例**
你想試用多隊友平行協作來做一次完整的 code review,但在對話裡叫 Claude「找三個隊友」卻毫無反應。原因是這個功能預設停用。你先在 PowerShell 跑 `$env:CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS = "1"`,再 `claude` 重新啟動;若想以後都能用,就改寫進 `~/.claude/settings.json` 的 env 區塊,這樣每次開 Claude Code 都自動帶起這個實驗旗標。

---

## 何時用 / 不該用 Agent Teams(強場景與反場景)

**指令怎麼下(範例)**
```
# 適合開隊伍(平行探索有實質價值)的任務,直接描述任務並要隊友:
# 1. 研究或審查:多位隊友同時查不同面向,再互相分享與挑戰彼此發現
請找三位隊友審查 PR #142:一位顧安全、一位顧效能、一位驗測試覆蓋,各自審完回報
# 2. 新模組 / 新功能:每位隊友各擁一塊,互不踩線
請找隊友平行開發 auth、billing、notification 三個新模組,各一人
# 3. 競爭假設 debug:每位隊友測不同理論,平行收斂找根因
請找 5 位隊友各查一個假設,讓他們互相辯論、互相試圖推翻對方的理論
# 4. 跨層協作:前端、後端、測試各派一人擁有自己那層
請找三位隊友分別負責前端、後端與測試的變更

# 不該開隊伍(改用單一 session 或 subagent)的情況:
#   序列任務(後一步要等前一步)
#   多人會改到同一個檔案
#   相依關係很多、彼此一直要等的工作
```

**使用情境大綱**
Agent Teams 在「平行探索有實質價值」時最有效,最強的四個場景是:研究或審查、新模組或功能、競爭假設 debug、跨層(前後端測試各一人)協作。反過來,Agent Teams 會帶來協調成本且明顯比單一 session 耗 token,只有在隊友能各自獨立作業時才划算;序列任務、會同檔編輯、或相依很多的工作,用單一 session 或 subagent 更有效率。

**使用情境範例**
你要審一支大 PR,單一 reviewer 容易一次只盯一類問題。你改開隊伍:「請找三位隊友審 PR,一位顧安全、一位顧效能、一位驗測試覆蓋」,三人同時上,各用不同視角過一遍,最後由 lead 彙整。反過來,若任務是「把設定檔逐步搬移、每步都要等上一步結果」這種序列又會改到同一檔的工作,就別開隊伍,留在單一 session 做,或用 subagent 跑唯讀的查找。

---

## 與 subagent 的選型對照(context / 溝通 / 協調 / 適用 / token 成本)

**指令怎麼下(範例)**
```
# 兩者都能平行,差別在「工人之間需不需要互相溝通」。對照表:
#
#               subagent                         Agent Teams(隊友)
#  context      各自獨立 context,結果回主代理     各自獨立 context,完全獨立
#  溝通         只回報結果給主代理,彼此不溝通     隊友之間可直接互傳訊息
#  協調         主代理統一調度所有工作            共享任務清單,自行協調認領
#  適用         只在乎結果的聚焦型任務            需要討論與協作的複雜工作
#  token 成本   較低,結果摘要回主 context        較高,每位隊友都是獨立 Claude
#
# 需要快速、聚焦、做完回報 → 用 subagent
# 隊友需要分享發現、互相挑戰、自行協調 → 用 Agent Teams
```

**使用情境大綱**
subagent 與 Agent Teams 都能平行作業,選型看「工人彼此要不要溝通」。subagent 各自獨立 context、只把結果回報給主代理、彼此不溝通、由主代理統一調度,token 成本較低,適合只在乎結果的聚焦任務。Agent Teams 的隊友各自獨立 context、可彼此直接對話、共享任務清單自行認領,token 成本較高,適合需要討論與協作的複雜工作。

**使用情境範例**
你要「跑三個獨立的唯讀查找,把結果摘要回來」,這種只在乎結果、工人間不必對話的工作,用 subagent 最省;它們做完把結果回給主代理即可。但若是「五個人各查一個 bug 假設,還要互相辯論推翻對方」,工人之間必須直接溝通、共享發現,這時就要用 Agent Teams,讓隊友透過共享任務清單與彼此訊息協作收斂。

---

## 選擇隊友顯示模式 teammateMode(in-process / auto / tmux / iterm2)

**指令怎麼下(範例)**
```
# 全域預設:編輯 ~/.claude/settings.json
{
  "teammateMode": "in-process"
}

# 可用值:
#   "in-process" 預設,所有隊友跑在同一個終端機,任何終端機都能用
#   "auto"       若已在 tmux 內或終端機是 iTerm2 就用分割視窗,否則退回 in-process
#   "tmux"       啟用分割視窗,自動判斷用 tmux 或 iTerm2
#   "iterm2"     明確使用 iTerm2 原生分割視窗(v2.1.186 起,需 it2 CLI)

# 只對單一 session 指定(PowerShell):用 --teammate-mode 旗標
claude --teammate-mode in-process
claude --teammate-mode auto
```

**使用情境大綱**
決定隊友要全部擠在同一個終端機(in-process),還是每位隊友各自一個分割視窗。預設是 in-process;分割視窗模式需要 tmux 或 iTerm2。

**使用情境範例**
你在 Windows 11 + PowerShell 環境工作,分割視窗模式(tmux / iTerm2)在 Windows 上不受支援,所以維持預設 `"in-process"` 最穩。你確認 `~/.claude/settings.json` 沒有被改成 `auto` 或 `tmux`;若只是某次想臨時指定,直接 `claude --teammate-mode in-process` 啟動即可,所有隊友會集中在同一個視窗用面板切換。

---

## Windows 平台模式限制(分割視窗在 Windows 不支援,只能用 in-process)

**指令怎麼下(範例)**
```
# Windows 11 + PowerShell:維持預設 in-process 即可,不需要安裝 tmux
claude --teammate-mode in-process

# 不要在 Windows 上設成 tmux / iterm2 / auto(會退回或失敗):
# 分割視窗模式不支援:VS Code 內建終端機、Windows Terminal、Ghostty
# tmux 傳統上在 macOS 最佳;iTerm2 為 macOS 專屬
```

**使用情境大綱**
分割視窗(split-pane)模式需要 tmux 或 iTerm2,且明確不支援 Windows Terminal、VS Code 內建終端機與 Ghostty,因此 Windows 使用者實務上只能用 in-process 模式。

**使用情境範例**
你看到文件提到「每位隊友各一個分割視窗、可同時看到所有人輸出」很心動,想在 Windows Terminal 開啟。但文件 Limitations 明列分割視窗模式不支援 Windows Terminal、VS Code 整合終端與 Ghostty,tmux 也是 macOS 才順。結論:在 Windows 11 你就乖乖用 in-process,靠方向鍵在面板切換隊友,功能完全可用,只是看不到多窗格同畫面。

---

## 啟動第一個隊伍 / 建立隊友(用自然語言請 Claude 產生)

**指令怎麼下(範例)**
```
# 啟用旗標並開啟 claude 後,直接用自然語言描述任務與想要的隊友角色:

I'm designing a CLI tool that helps developers track TODO comments across
their codebase. Spawn three teammates to explore this from different angles:
one on UX, one on technical architecture, one playing devil's advocate.

# 繁中也可:
我要設計一個追蹤程式碼中 TODO 註解的 CLI 工具。請找三個隊友從不同角度探索:
一個專注 UX、一個專注技術架構、一個扮演魔鬼代言人(devil's advocate)。
```

**使用情境大綱**
啟用功能後不需要先手動建立隊伍(v2.1.178 起取消了 TeamCreate 步驟),直接在對話描述任務與想要的隊友角色,Claude 就會自動產生隊友並協調工作。隊友的產生一律需要你確認,Claude 不會擅自開。

**使用情境範例**
你要評估一個新功能設計,想要正反並陳。你在已啟用 Agent Teams 的 session 直接打:「請找三個隊友從不同角度探索這個 CLI 設計:一個顧 UX、一個顧架構、一個專門挑毛病」。Claude 會建立共享任務清單、為每個視角產生一位隊友、讓他們各自探索,最後彙整結果。主控(lead)終端機下方的 agent 面板會列出這幾位隊友。

---

## 指定隊友數量與模型(Specify teammates and models)

**指令怎麼下(範例)**
```
# 在 spawn 指令裡明講要幾位、用哪個模型:
Spawn 4 teammates to refactor these modules in parallel. Use Sonnet for
each teammate.

# 繁中:
請找 4 位隊友平行重構這些模組,每位都用 Sonnet。

# 預設隊友模型在 /config 設定:
/config
# 找到「Default teammate model」,選具體模型或選
# 「Default (leader's model)」讓隊友跟著 lead 目前的模型
```

**使用情境大綱**
可讓 Claude 自己決定隊友數,或在指令明確指定數量與模型。隊友預設不繼承 lead 的 /model 選擇,可在 /config 的 Default teammate model 統一設定。

**使用情境範例**
你要平行重構 4 個彼此獨立的模組,想省 token,於是打:「請找 4 位隊友平行重構這些模組,每位都用 Sonnet」。若你希望以後沒特別指定時隊友都跟 lead 同一個模型,就跑 `/config` 把「Default teammate model」設成「Default (leader's model)」,避免每次都要在 prompt 裡寫模型。

---

## in-process 操作:方向鍵切換 / Enter 進入 / Esc 中斷

**指令怎麼下(範例)**
```
# 在 lead 終端機下方的 agent 面板操作(in-process 模式):
#   Up / Down 方向鍵 :選取某位隊友
#   Enter            :開啟該隊友的 transcript,進入後直接打字就是發訊息給他
#   Esc(Escape)    :中斷該選取隊友目前這一回合(turn)
#   x                :停止(stop)選取的隊友
#   Ctrl+T           :切換(顯示/隱藏)任務清單
```

**使用情境大綱**
in-process 模式下用鍵盤在 agent 面板操控隊友:方向鍵選人、Enter 進入並直接對話、Esc 中斷當前回合、x 停止隊友、Ctrl+T 切換任務清單。

**使用情境範例**
三位隊友正在跑,你發現「架構」那位走錯方向。你在 agent 面板按 Down 選到他,先按 Esc 中斷他目前這回合,再按 Enter 進入他的 transcript,直接打字補充正確需求方向;看完想回到整體任務狀態就按 Ctrl+T 叫出任務清單;若某位隊友已經沒用了,選到他按 x 把他停掉。

---

## 閒置隊友自動隱藏(v2.1.181 起)

**指令怎麼下(範例)**
```
# 不需要指令,行為說明:
# 閒置的隊友其面板列會在 30 秒後自動隱藏,下一回合(next turn)再出現。
# 隱藏期間隊友仍在執行、仍可被定址。
# 要把它叫回面板:用名字傳一則訊息給它,例如:
請傳訊息給 researcher 隊友,問他目前進度
```

**使用情境大綱**
閒置超過 30 秒的隊友會從 agent 面板暫時隱藏,但仍在執行且可定址;傳訊息給它(用名字)就會再度出現。這是排查「隊友不見了」時要先知道的行為。

**使用情境範例**
你掃過 agent 面板,發現本來有的 researcher 不見了,以為它崩了。其實它只是閒置超過 30 秒被自動隱藏。你在對話打:「請傳訊息給 researcher 隊友,問他結論」,它就會回到面板並接著回覆。這正是 Troubleshooting 裡「Teammates not appearing」的常見原因之一。

---

## 直接和指定隊友對話(Talk to teammates directly)

**指令怎麼下(範例)**
```
# in-process:方向鍵選隊友 → Enter 進入 → 直接打字發訊息
# 或用 lead 自然語言指名某位隊友:
請告訴 backend 隊友改用連線池,並把逾時設為 5 秒

# 一次只能指名一位;要通知全部人,就一位一封分別發。
```

**使用情境大綱**
每位隊友都是完整獨立的 Claude Code session,可直接指名對話以追加指示、追問或修正方向。可用面板 Enter 進入直接打字,或請 lead 指名某位隊友轉達。一次訊息只能指定一個收件者。

**使用情境範例**
重構途中你想讓負責後端的隊友改走連線池。你可以按方向鍵選到該隊友、Enter 進入後直接打「改用連線池,逾時 5 秒」;或不進去,直接對 lead 說「請告訴 backend 隊友改用連線池、逾時 5 秒」。若要同時通知 backend 與 frontend 兩位,得分兩封各自指名,因為沒有群播。

---

## 隊友 context:獨立 context window、載入專案設定但不繼承 lead 對話歷史

**指令怎麼下(範例)**
```
# 沒有對應指令,是隊友被 spawn 時的 context 行為:
#   每位隊友各有獨立的 context window
#   被 spawn 時載入與一般 session 相同的專案 context:
#     CLAUDE.md、MCP servers、skills
#   另外收到 lead 給它的 spawn prompt(spawn 時的指示)
#   但「不」繼承 lead 的對話歷史
#
# 因此 spawn 時要把任務細節寫進 prompt,別假設隊友知道你和 lead 聊過什麼:
請開一位 security reviewer 隊友,prompt 寫:「審查 src/auth/ 認證模組的安全漏洞,
聚焦 token 處理、session 管理、輸入驗證;本 app 用 JWT 存在 httpOnly cookie,
回報問題並附嚴重度。」
```

**使用情境大綱**
每位隊友是獨立的 Claude Code session,擁有自己的 context window。被 spawn 時它會載入和一般 session 一樣的專案 context:CLAUDE.md、MCP servers、skills,並收到 lead 給的 spawn prompt;但它「不」繼承 lead 先前的對話歷史。所以 spawn 指令必須帶足任務細節,隊友才知道要做什麼。

**使用情境範例**
你和 lead 在對話裡已經討論半天某模組的背景,接著叫它開一位隊友處理。隊友上線後卻像沒看過前面討論,因為它不繼承 lead 的對話歷史,只拿到 CLAUDE.md、MCP、skills 與 spawn prompt。正確做法是把背景與要求直接寫進 spawn prompt,例如指明檔案路徑、聚焦項目、技術前提與回報格式,隊友才能一次就上手。

---

## 用子代理定義(subagent)當隊友角色範本

**指令怎麼下(範例)**
```
# 先在 subagent 範圍(project / user / plugin / CLI)定義好角色,
# 再 spawn 時用名字引用該 agent type:
Spawn a teammate using the security-reviewer agent type to audit the auth module.

# 繁中:
請用 security-reviewer 這個 agent type 開一位隊友,稽核 auth 模組。
```

**使用情境大綱**
可把角色(如 security-reviewer、test-runner)定義成 subagent 一次,之後同時用於委派 subagent 與 Agent Team 隊友。隊友會套用該定義的 tools allowlist 與 model,定義內文會附加到隊友 system prompt。注意:subagent 的 skills 與 mcpServers frontmatter 在當隊友時不套用。

**使用情境範例**
你已經寫好一個 security-reviewer 子代理定義(限定唯讀工具、指定模型、附上稽核準則)。做 PR 安全審查時不用重打一長串指示,直接說:「請用 security-reviewer agent type 開一位隊友稽核 auth 模組」。隊友就會帶著該定義的工具白名單與模型上線,而 SendMessage 與任務管理工具一律可用,不受 tools 限制影響。

---

## 要求隊友先計畫再實作(Require plan approval)

**指令怎麼下(範例)**
```
# 在 spawn 指令要求隊友先進唯讀 plan mode,經 lead 核可才動手:
Spawn an architect teammate to refactor the authentication module.
Require plan approval before they make any changes.

# 用準則影響 lead 的核可判斷:
Spawn an architect teammate to refactor auth. Require plan approval, and
only approve plans that include test coverage.
```

**使用情境大綱**
對複雜或高風險任務,可要求隊友先在唯讀 plan mode 提計畫,等 lead 核可才實作;被駁回會帶 feedback 重做。lead 會自主判斷核可與否,可在 prompt 給它核可準則。

**使用情境範例**
要重構認證模組這種高風險工作,你打:「開一位 architect 隊友重構 auth 模組,動手前必須先送計畫核可,且只核可有包含測試覆蓋的計畫」。隊友會在唯讀模式擬計畫送審;若 lead 覺得沒測試就駁回並附原因,隊友據此修正再送,通過後才開始改 code,降低亂改的風險。

---

## 指派與認領任務(共享任務清單)

**指令怎麼下(範例)**
```
# lead 指派指定任務給指定隊友:
請把『撰寫整合測試』這個任務指派給 tester 隊友

# 或讓隊友自行認領下一個未指派、未被卡住的任務(self-claim,預設行為)

# 任務有相依:被相依的任務完成後,blocked 任務會自動解鎖
# 認領用 file locking 防止多人同時搶同一任務的競態
```

**使用情境大綱**
共享任務清單協調全隊工作,任務有 pending / in progress / completed 三態,並可設相依;lead 可明確指派,隊友也可在完成後自行認領下一個未被卡住的任務。認領用檔案鎖避免搶單競態。

**使用情境範例**
你有 15 個獨立任務、3 位隊友。lead 把工作切成任務後,你可指名「把『寫整合測試』指派給 tester」,其餘讓隊友做完一個就自動認領下一個。某任務 B 相依任務 A,A 完成後 B 會自動從 blocked 解鎖。文件建議每位隊友抓 5-6 個任務最有效率。

---

## 優雅關閉隊友(Shut down teammates)

**指令怎麼下(範例)**
```
# 用名字請 lead 送出關閉請求(隊友可同意或附理由拒絕):
Ask the researcher teammate to shut down

# 繁中:
請 researcher 隊友關閉並結束 session

# 註:整個 session 結束時,隊伍共享目錄會自動清理,不需另外清。
```

**使用情境大綱**
用隊友名字請 lead 送出關閉請求,隊友可優雅退出或附理由拒絕。session 結束時隊伍 config 目錄會自動清理;任務清單目錄則保留在本機供 resume。

**使用情境範例**
researcher 已交出調查結論,後面任務用不到它,留著只是繼續吃 token。你打:「請 researcher 隊友關閉」,lead 發出 shutdown 請求,researcher 完成手上這一步後優雅結束。你不必手動清目錄,整個 session 收掉時隊伍設定目錄會自動移除。

---

## 用 hooks 設品質關卡(TeammateIdle / TaskCreated / TaskCompleted)

**指令怎麼下(範例)**
```
# 在 settings.json 設定 hooks,用 exit code 2 退回並送 feedback:
# TeammateIdle  :隊友將進入閒置前觸發,exit 2 送回饋讓它繼續做
# TaskCreated   :任務建立時觸發,exit 2 擋下建立並送回饋
# TaskCompleted :任務標記完成時觸發,exit 2 擋下完成並送回饋

# 範例(settings.json,概念示意):
{
  "hooks": {
    "TaskCompleted": [
      { "hooks": [ { "type": "command", "command": "pwsh -File C:\\hooks\\check.ps1" } ] }
    ]
  }
}
```

**使用情境大綱**
用 hooks 在隊友將閒置、任務被建立或被標記完成時強制檢查:hook 以 exit code 2 退回並送 feedback,擋下動作或讓隊友繼續工作。

**使用情境範例**
你不想讓隊友把測試還沒過的任務標成完成。你掛一個 TaskCompleted hook 去跑測試腳本,測試失敗就 exit 2,Claude 會擋下「完成」並把失敗訊息回送給隊友,逼它修到綠燈才放行。同理可用 TeammateIdle 在隊友想偷懶收工時 exit 2 把它叫回去繼續做。

---

## 排查問題:隊友沒出現 / 停在錯誤 / lead 提早收工

**指令怎麼下(範例)**
```
# 隊友沒出現:
#  - in-process 用方向鍵在面板選、Enter 進入查看
#  - 閒置被隱藏 → 用名字傳訊息叫回
#  - 確認任務夠複雜到值得開隊伍

# 隊友卡在錯誤:選到該隊友 Enter 進入看輸出,給指示或開一位替補
請開一位替補隊友接手 frontend 那位未完成的工作

# lead 提早收工或自己動手:
Wait for your teammates to complete their tasks before proceeding
請等所有隊友完成任務再繼續,不要自己先動手做
```

**使用情境大綱**
常見故障處理:隊友沒出現(可能被閒置隱藏或任務太簡單)、隊友遇錯停住(進去給指示或開替補)、lead 太早判定完成或搶著自己做(叫它等隊友)。

**使用情境範例**
跑到一半你發現 lead 不等隊友、自己埋頭改 code。你打:「請等所有隊友完成任務再繼續,不要自己先動手做」。又如某隊友撞到錯誤就停了,你選到它 Enter 進去看輸出,要嘛直接補指示讓它復原,要嘛打「請開一位替補隊友接手它未完成的工作」。若 lead 提早宣布隊伍做完,直接叫它繼續即可。

---

## 架構與目錄:team config 與 task list 放哪、何時刪、保留期

**指令怎麼下(範例)**
```
# 沒有對應指令,是隊伍在本機的儲存位置與生命週期:
# 隊伍與任務以「session 衍生名」儲存,team-name = "session-" 加上 session ID 前 8 碼
#
#   team config :~/.claude/teams/{team-name}/config.json
#   task list   :~/.claude/tasks/{team-name}/
#
# 兩者都由 Claude Code 在 session 啟動時自動產生,並隨隊友加入/閒置/離開更新
#   team config 目錄:session 結束時自動移除
#   task list 目錄  :保留在本機、永不上傳,供 resume 後接續任務
#   保留期由 cleanupPeriodDays 控管(與 session transcript 同一個設定)
#
# 注意:config 存 runtime 狀態(session ID、tmux pane ID 等),不要手改或預先寫,
#       下次狀態更新會覆蓋掉。
```

**使用情境大綱**
隊伍與任務以 session 衍生名儲存在本機,team-name 是 `session-` 加 session ID 前 8 碼。team config 在 `~/.claude/teams/{team-name}/config.json`,task list 在 `~/.claude/tasks/{team-name}/`。兩者由 Claude Code 在 session 啟動時自動建立並持續更新;session 結束時 config 目錄會被移除,task list 目錄則保留在本機、永不上傳,供 resume 接續,保留期由 `cleanupPeriodDays` 控管(與 session transcript 共用同一設定)。

**使用情境範例**
你想知道隊伍的狀態檔放哪、會不會外傳。答案:config 在 `~/.claude/teams/session-xxxxxxxx/config.json`,任務在 `~/.claude/tasks/session-xxxxxxxx/`。session 收掉時 config 目錄自動清掉,但任務目錄留著(永遠只在本機、不上傳),所以隔天 resume 還找得到任務。若你發現舊任務目錄一直堆著,記得保留期是吃 `cleanupPeriodDays`,跟你管 session transcript 的那個設定是同一個。另外別手動去改 config,裡面是 runtime 狀態,下次更新會被蓋回去。

---

## Best practices:隊伍人數、每人任務量、spawn 給足細節、避免同檔、持續監看

**指令怎麼下(範例)**
```
# 沒有對應指令,是平行作業的實務建議:
# 1. 多數情境用 3-5 位隊友:平衡平行效益與協調成本,過多會邊際遞減
# 2. 每位隊友約抓 5-6 個任務最順:不會太閒、也不會一直切換 context
#    (例:15 個獨立任務,3 位隊友是好起點)
# 3. spawn 時給足任務細節:隊友不繼承 lead 對話歷史,要把背景寫進 prompt
# 4. 別讓兩位隊友改同一個檔案:會互相覆蓋,按檔案分工讓各人擁有不同檔
# 5. 持續監看導正:定期看進度、把走偏的拉回、邊收邊彙整,別放生太久
```

**使用情境大綱**
平行作業的實務建議:多數工作流用 3-5 位隊友最平衡(再多會邊際遞減);每位隊友約 5-6 個任務最有效率,15 個獨立任務配 3 人是好起點;spawn 時要把任務細節寫進 prompt(隊友不繼承 lead 對話歷史);兩位隊友不要改同一個檔以免互相覆蓋,改用按檔案分工;全程要持續監看、適時導正、邊做邊彙整。

**使用情境範例**
你有 15 個彼此獨立的小任務想平行做。照建議配 3 位隊友(每人約 5 個任務),而不是一口氣開 10 個,免得協調成本爆掉又邊際遞減。spawn 每位時把該負責的檔案與要求寫清楚,並刻意讓三人各自擁有不重疊的檔案集,避免兩人改到同一個檔互相蓋掉。開跑後你不放著不管,而是隔一陣子就掃面板看進度、把走錯方向的隊友拉回、把已完成的成果先彙整起來。

---

## 權限與成本:--dangerously-skip-permissions 傳染、權限冒泡、token 隨人數線性成長

**指令怎麼下(範例)**
```
# 權限:隊友承襲 lead 的權限設定
#   lead 若用 --dangerously-skip-permissions 啟動,所有隊友也都跳過權限
claude --dangerously-skip-permissions   # 慎用:會傳染給每位隊友
#
#   隊友的權限請求會冒泡到 lead,逐一彈窗很煩
#   建議事前在 permission 設定 pre-approve 常用操作,減少打斷
#   (spawn 後可個別改某隊友的權限模式,但不能在 spawn 當下設定個別權限)

# 成本:Agent Teams 比單一 session 明顯耗 token
#   每位隊友各有 context window,token 用量隨「活躍隊友數」線性成長
#   研究/審查/新功能值得;例行小事用單一 session 更省
```

**使用情境大綱**
權限方面,隊友一律承襲 lead 的權限設定:若 lead 帶 `--dangerously-skip-permissions`,所有隊友都會跟著跳過權限,務必慎用;隊友的權限請求會冒泡回 lead,建議事前 pre-approve 常用操作以減少彈窗打斷(spawn 後可個別調整,但不能在 spawn 當下設定個別權限)。成本方面,Agent Teams 比單一 session 明顯耗 token,每位隊友各有 context window,用量隨活躍隊友數線性成長,例行小事用單一 session 更划算。

**使用情境範例**
你開隊伍跑重構,結果每位隊友每要動一次檔就向 lead 要權限,彈窗接連不斷。你先在 permission 設定把常用的編輯與測試指令 pre-approve,打斷就少很多。你一度想用 `--dangerously-skip-permissions` 一勞永逸,但想到這會傳染給每位隊友、等於全隊都不再過權限把關,風險太高就放棄。另外你發現 token 燒得比平常快,因為三位隊友各有 context、用量隨人數線性疊加,於是把例行小任務收回單一 session 做,只在研究審查這種值得平行的工作才開隊伍。

---

## Agent Teams 已知限制(Limitations)

**指令怎麼下(範例)**
```
# 沒有對應指令,使用前需知道的限制清單:
# 1. in-process 隊友不支援 session 續接:/resume 與 /rewind 不會還原
#    in-process 隊友;resume 後若 lead 找不到舊隊友,叫它重新 spawn。
# 2. 任務狀態可能落後:隊友有時忘了標完成而卡住相依任務,需手動更新。
# 3. 關閉可能慢:隊友會做完當前 request / tool call 才關。
# 4. 一個 session 只有一個隊伍,不能跨 session 共用、不能多個具名隊伍。
# 5. 不能巢狀:隊友不能再開自己的隊友,只有 lead 能管理隊伍。
# 6. lead 固定:主 session 終身為 lead,不能轉移領導權。
# 7. 權限在 spawn 時定:隊友承襲 lead 的權限模式,事後可個別改,
#    但不能在 spawn 當下設定個別權限。
# 8. 分割視窗需 tmux/iTerm2:不支援 VS Code 內建終端、Windows Terminal、Ghostty。
```

**使用情境大綱**
Agent Teams 仍是實驗功能,有多項限制:in-process 隊友無法 resume/rewind、任務狀態可能落後、關閉偏慢、一 session 一隊、不能巢狀、lead 固定、權限在 spawn 時決定、分割視窗只支援 tmux/iTerm2。

**使用情境範例**
你昨天用隊伍做到一半關掉,今天 `/resume` 想接著做,結果 lead 一直想對已不存在的隊友傳訊息。這是因為 in-process 隊友不支援 session 續接。處理方式:直接叫 lead 重新 spawn 新隊友。另外你在 Windows 想用分割視窗也行不通,VS Code 終端與 Windows Terminal 都不支援,只能用 in-process。
