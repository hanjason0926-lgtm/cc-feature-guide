# 非斜線觸發:前綴、關鍵字與快捷鍵 (Text Triggers & Shortcuts)

> 這篇收錄「不是斜線指令、但能讓 Claude Code 做事」的觸發方式:輸入前綴、關鍵字、自動觸發的子代理、多模態輸入,以及鍵盤快捷鍵。斜線指令請見 `01-slash-commands.md`。

## / 前綴:叫出指令與 skill 選單

**指令怎麼下(範例)**
```
在輸入列開頭打 /
/ 後接字母可即時過濾,例如 /comp 篩出 /compact、/se 篩出 /security-review
```

**使用情境大綱**
在輸入列開頭輸入 / 會叫出指令選單,涵蓋內建指令、bundled/自訂 skill,以及 plugin 與 MCP server 貢獻的指令。指令只有放在訊息開頭才會被辨識。

**使用情境範例**
記不得指令全名時直接打 / 瀏覽選單;想壓縮對話脈絡時打 /compact。完整指令清單見 01。

---

## # 前綴:快速寫入記憶 / CLAUDE.md

**指令怎麼下(範例)**
```
在輸入框最前面打 # 接內容,送出後會跳出選單讓你選寫進哪個記憶檔(專案 CLAUDE.md、使用者層 ~/.claude/CLAUDE.md、本機 CLAUDE.local.md,或自動記憶)。
# 提交前一定要先跑 npm run lint
# 這個專案的 API handler 放在 src/api/handlers/
```

**使用情境大綱**
想把某個規則或慣例長期記住、跨 session 都生效,又不想手動開檔編輯時。

**使用情境範例**
Claude 又一次用了錯的縮排,你直接打「# 一律用 2 空格縮排」,選寫進專案 CLAUDE.md,之後每個 session 開頭都會自動載入這條規則。

---

## ! 前綴:Shell 模式直接跑指令

**指令怎麼下(範例)**
```
在輸入框最前面打 ! 接指令,進入 Shell 模式,不經 Claude 解讀直接執行,並把指令與輸出加進對話脈絡。PowerShell 範例:
! git status
! npm test
! Get-ChildItem

延伸用法:
- 把整行以 ! 開頭的文字貼進空白輸入列,會自動進 Shell 模式(等同手動鍵入 !)。
- Shell 模式下打部分指令再按 Tab,可從本專案先前的 ! 指令做歷史補全。
- 離開 Shell 模式:在空白輸入框按 Escape、Backspace 或 Ctrl+U。
- 自 v2.1.186 起,輸出落到對話後 Claude 會自動針對結果回應(可用 settings.json 的 respondToBashCommands=false 關掉)。
```

**使用情境大綱**
想在不離開 Claude Code 的情況下,快速跑一兩個 shell 指令,並讓結果進入對話脈絡供 Claude 參考或解讀。

**使用情境範例**
測試掛掉,你打「! npm test」直接看到紅字,輸出自動進對話,Claude 接著就幫你解釋是哪幾個 case 失敗,不必再貼一次。

---

## @ 前綴:提及檔案 / 目錄 / MCP 資源

**指令怎麼下(範例)**
```
在輸入框任意位置打 @ 觸發路徑自動完成,把檔案或目錄帶進對話:
解釋 @src/utils/auth.js 的邏輯
@src/components 的結構長怎樣?

規則:
- 單一檔案=帶入完整內容;目錄=帶入檔案列表(非內容)。
- 一句可同時引用多個檔案(如「@file1.js 和 @file2.js」),還會一併帶入該檔所在與上層目錄的 CLAUDE.md。
- 也支援 MCP 資源,格式為 @server:resource,例如 @github:repos/owner/repo/issues。
```

**使用情境大綱**
要 Claude 針對特定檔案、目錄或已連線 MCP server 的資源作答時,直接精準指定來源,省去描述路徑與等待讀取。

**使用情境範例**
你想搞懂某段驗證邏輯,直接打「解釋 @src/utils/auth.js 的邏輯」,Claude 先把整份檔案讀進來再回答;已掛 notion MCP 時,「整理 @notion:某資料庫頁面 的待辦」會把該資源拉進脈絡。

---

## ultrathink 關鍵字(單回合加深推理)

**指令怎麼下(範例)**
```
在提示句的任意位置寫入 ultrathink,即可請 Claude 在「這一回合」加深推理(不改變 session 的 effort 設定):
ultrathink 這個競態條件要怎麼根治
重構這個模組,先 ultrathink 把邊界情況想清楚再動手
重點:目前 Claude Code 只辨識 ultrathink 這一個關鍵字;think、think hard、think more 等字會被當成普通提示文字,不會被辨識為關鍵字。
要持續調整推理深度請改用 /effort 或 Alt+T(切換延伸思考);也可直接在提示或 CLAUDE.md 寫「多想一點/少想一點」,模型會在現有 effort 內回應。
```

**使用情境大綱**
遇到難題、需要更深推理(架構決策、tricky bug、多檔牽動)時,在該回合的提示加 ultrathink 一鍵加深;它只加一段 in-context 指示,送到 API 的 effort 等級不變。

**使用情境範例**
排查一個間歇性的競態條件,你在提示寫「ultrathink 這個 race condition 怎麼根治」,Claude 該回合做更深推演;若想整個 session 都更用力,改用 /effort high 或按 Alt+T,而不是打 think hard(那不會被辨識)。

---

## ultracode 關鍵字:觸發 Workflow 多代理編排

**指令怎麼下(範例)**
```
在一般對話框句首打 ultracode,後面接你要做的大任務:
ultracode 幫我把這個 repo 的測試全部跑過、修掉壞掉的、再寫一份報告
```

**使用情境大綱**
(此為本 build/環境的功能或 bundled skill 行為,公開官方文件未收錄。)
ultracode 是 Claude Code 的設定值(等同 xhigh 推理 + 自動 Workflow 編排)。在對話中當關鍵字打出,會讓 Claude 啟動多代理編排,把一個大任務拆成多個子代理平行/串接執行。也可用 /effort ultracode 設成本 session 預設。

**使用情境範例**
你有個大型重構任務,想一次發動規劃→搜尋→實作→驗證的多階段編排,而不是一問一答慢慢來。句首打 ultracode 再描述整體目標,它會自動拆派給多個 agent。

---

## 程式碼 import anthropic 自動觸發 /claude-api

**指令怎麼下(範例)**
```
專案程式碼出現 import anthropic 或 from '@anthropic-ai/sdk' 時,Claude 會自動載入 /claude-api 參考;也可手動:
/claude-api
/claude-api migrate
```

**使用情境大綱**
(此為本 build/環境的功能或 bundled skill 行為,公開官方文件未收錄。)
撰寫或修改會呼叫 Claude API / Anthropic SDK 的程式時,Claude 自動把模型 ID、串流、tool use、pricing 等正確參考材料拉進上下文,避免憑記憶亂答。

**使用情境範例**
你在 Python 檔頂端寫下 import anthropic 後請 Claude 幫你接 streaming,Claude 自動觸發 /claude-api 載入正確用法與最新模型 ID;要升級舊程式則打 /claude-api migrate。

---

## 自然語言提問自動觸發 claude-code-guide 子代理

**指令怎麼下(範例)**
```
直接用白話問「Claude Code 怎麼用」類問題,不必指名代理:
Claude Code 有哪些非斜線的觸發機制?
@ 前綴跟 # 前綴差在哪?
```

**使用情境大綱**
(此為本 build/環境的功能或 bundled skill 行為,公開官方文件未收錄。)
想問 Claude Code 本身的功能、用法、設定時,系統判斷後會自動派 claude-code-guide 子代理去查文件回答,而非用主模型憑記憶猜。

**使用情境範例**
你不確定某個快捷前綴的用途,直接問「! 開頭是做什麼的」,系統辨識這是 Claude Code 功能問題,自動叫 claude-code-guide 來回答。

---

## 自然語言提問自動觸發 Explore / Plan 子代理

**指令怎麼下(範例)**
```
需要大範圍搜尋/盤點 → 自動派 Explore:
這個 repo 裡所有產生 MD 的腳本散在哪幾支?
找出所有會呼叫 shutdown 的排程任務

需要先規劃再動手 → 自動派 Plan:
幫我規劃把這套工具遷移到新 server 的步驟
先列計畫再開始改
```

**使用情境大綱**
(此為本 build/環境的功能或 bundled skill 行為,公開官方文件未收錄。)
請求牽涉全庫搜尋/盤點時系統自動派 Explore 平行掃描;任務複雜、需先擬步驟時自動派 Plan 先產出計畫。

**使用情境範例**
你問「哪些檔案會讀到那個設定」涉及全庫搜尋,系統自動派 Explore 掃描多處彙整回來;你說「幫我把這個遷移做掉」,系統先派 Plan 出分步計畫供確認再實作。

---

## 委派或指名子代理(use a subagent / 用 XXX agent)

**指令怎麼下(範例)**
```
用自然語言委派,不必指名:
用一個 subagent 去調查 token refresh 的流程

或直接點名強制指定某代理,覆蓋自動判斷:
用 claude-code-guide 回答我這個快捷鍵問題
用 Explore agent 去找所有相關檔案
用 Plan 先幫我擬步驟
```

**使用情境大綱**
想把探索工作丟到獨立 context 跑、只把摘要帶回來以保持主對話乾淨時,用「用一個 subagent...」委派;已知該用哪個代理、不想靠自動判斷時,直接句中指名強制指定。

**使用情境範例**
怕一次讀太多檔塞爆主脈絡,說「派一個子代理去摸清楚付款模組怎麼處理退款」;或系統常把功能問題用主模型回答,你就寫「用 claude-code-guide 回答」強制走專用代理。

---

## /btw 側邊提問:不污染對話歷史的快速問答

**指令怎麼下(範例)**
```
用 /btw 接一個關於目前工作的快速問題,問答只出現在可關閉的 overlay,不會進入對話歷史:
/btw 剛剛那個設定檔叫什麼名字?
/btw 你前面為什麼選那個做法?

overlay 出現答案後可按:
- Space / Enter / Esc 關閉答案回到輸入列
- Up / Down 捲動答案
- c 把答案以原始 Markdown 複製到剪貼簿
- f fork 成新 session(帶入母對話與這則問答,續問可用完整工具)
- x 清掉上方先前的 /btw 問答清單
```

**使用情境大綱**
想在不打斷主任務、也不弄髒對話脈絡的前提下,針對「Claude 這個 session 已經知道的事」快速問一句。/btw 看得到完整對話脈絡但沒有工具(不能讀檔、跑指令、搜尋),Claude 工作中也能用,它在獨立通道回答不會打斷主回合。

**使用情境範例**
Claude 正在跑一個長任務,你想起忘了它剛讀的設定檔名,打「/btw 那個設定檔叫什麼」直接在 overlay 得到答案,看完按 Esc 關掉,主任務照跑;要把這條岔題展開深究就在 overlay 按 f fork 成新 session。

---

## 貼上或拖曳圖片(多模態視覺輸入)

**指令怎麼下(範例)**
```
把圖片直接貼上(Ctrl+V)或拖曳進輸入框,再配文字:
(貼上一張錯誤畫面截圖)
這個錯誤訊息是什麼意思,怎麼修?
```

**使用情境大綱**
想讓 Claude Code 看截圖、圖表、UI、流程圖等視覺內容並據此作答時,直接貼圖或拖曳檔案進來,圖片成為這輪的視覺上下文。

**使用情境範例**
你截了一張 SQL Server 報錯畫面,直接貼進對話並問「這要怎麼解」,模型直接讀圖判讀錯誤,不必逐字打出錯誤訊息。

---

## 貼上長文字(自動轉成折疊區塊)

**指令怎麼下(範例)**
```
直接把一大段 log / 程式碼 / 文件貼進輸入框:
(貼上數百行 error log)
幫我找出根因
```

**使用情境大綱**
需要把大量文字餵給模型又不想洗爆輸入框時,直接貼上即可:超長內容會被折疊成可展開的貼上區塊。

**使用情境範例**
你要它分析數百行錯誤 log,整段貼進去,Claude Code 自動收成一個折疊區塊當上下文,你只要補一句「找出根因」。

---

## Ctrl+C:中斷執行 / 清空輸入 / 離開(核心中斷鍵)

**指令怎麼下(範例)**
```
執行中(Claude 正在回應或跑工具):按一次 Ctrl+C 中斷當前操作。
空閒時(沒有東西在跑):
- 輸入列有文字 -> 第一次按 Ctrl+C 清空輸入。
- 輸入列已空(或已清空後)-> 再按一次 Ctrl+C 離開 Claude Code。
```

**使用情境大綱**
Ctrl+C 是核心的中斷/離開鍵:有任務在跑就先打斷;沒任務在跑時,第一下清掉手上輸入、第二下退出 Claude Code。

**使用情境範例**
Claude 跑歪了一個指令,按 Ctrl+C 立刻喊停;事情都做完、輸入列也空了,連按兩次 Ctrl+C 收工離開。

---

## Ctrl+D:送出 EOF 離開 session

**指令怎麼下(範例)**
```
在輸入列(通常為空)按 Ctrl+D 送出 EOF 訊號,直接離開 Claude Code session。
```

**使用情境大綱**
習慣用 shell EOF 慣例收尾的人,可用 Ctrl+D 結束 session,等同退出 Claude Code。

**使用情境範例**
一輪工作做完,直接按 Ctrl+D 關掉這個 session,不必另外打離開指令。

---

## readline 文字編輯鍵:行內游標移動與刪除

**指令怎麼下(範例)**
```
游標移動:
Ctrl+A 移到(當前邏輯行的)行首
Ctrl+E 移到行尾
Alt+B 往前移一個詞、Alt+F 往後移一個詞

刪除(刪掉的文字會暫存,可貼回):
Ctrl+K 刪到行尾
Ctrl+U 刪到行首(多行輸入可重複按跨行清除;macOS 上 Cmd+Backspace 也對映此鍵)
Ctrl+W 刪掉前一個詞(Windows 上 Ctrl+Backspace 同效)

貼回 / 循環:
Ctrl+Y 貼回剛才用 Ctrl+K / Ctrl+U / Ctrl+W 刪掉的文字
Alt+Y 在 Ctrl+Y 之後按,循環取用先前刪除過的歷史文字

備註:Alt+B / Alt+F / Alt+Y 在 macOS 需先把 Option 設為 Meta。
```

**使用情境大綱**
不靠滑鼠,用 readline 慣用鍵在輸入列快速移動游標、整段刪改與貼回,適合改長 prompt。

**使用情境範例**
一段 prompt 開頭打錯,按 Ctrl+A 跳行首、Ctrl+K 把整行刪到尾重打;誤刪了一段又想救回,按 Ctrl+Y 貼回,再按 Alt+Y 換成更早刪掉的那段。

---

## 貼上圖片:Windows / WSL 用 Alt+V

**指令怎麼下(範例)**
```
從剪貼簿貼入圖片,貼上後會在游標處插入一個 [Image #N] 標記,可在 prompt 中按位置引用:
- Windows / WSL:用 Alt+V(若終端機攔截了 Ctrl+V,改用 Alt+V;WSL 兩者皆有綁定)。
- iTerm2(macOS):Cmd+V。
- 其他情況:Ctrl+V。
範例:
(Alt+V 貼上一張截圖,出現 [Image #1])
[Image #1] 這個錯誤畫面該怎麼修?
```

**使用情境大綱**
在 Windows / WSL 上貼圖時,Ctrl+V 常被終端機吃掉,改用 Alt+V 才貼得進去;貼入後以 [Image #N] 在文字中精準引用某張圖。

**使用情境範例**
你在 Windows Terminal 截了張報錯畫面,Ctrl+V 沒反應,改按 Alt+V 插入 [Image #1],再打「[Image #1] 這個 stack trace 指向哪個檔」讓 Claude 對著該圖回答。

---

## Esc 單擊:中斷當前回合(保留已完成的工作)

**指令怎麼下(範例)**
```
Claude 正在回應或跑工具時,按一次 Esc 即中斷該回合。
與「Esc Esc」不同:單擊只打斷,不清空輸入也不開倒帶選單。
```

**使用情境大綱**
回應方向跑歪或漏了關鍵限制時即時喊卡,馬上補指令,已做的工作會留著。

**使用情境範例**
Claude 開始大改一個你沒打算動的檔案,按一次 Esc 立刻停手,接著補一句「那個檔別動,只改連線字串」。

---

## Esc Esc(連按兩次):清草稿 / 開倒帶選單

**指令怎麼下(範例)**
```
輸入列有文字時連按兩下 Esc:清空並把草稿存進歷史(按 Up 可叫回)。
輸入列為空時連按兩下 Esc:開啟 rewind 倒帶選單,還原或摘要先前某時點的程式碼與對話。
```

**使用情境大綱**
雙擊 Esc 依輸入列是否有文字而有兩種行為:有文字當清草稿,空白時叫出 checkpointing 倒帶選單。

**使用情境範例**
Claude 改了一輪你不滿意,清空輸入列後連按兩次 Esc 開倒帶選單,把工作目錄與對話還原到改動前再重下指示。

---

## Shift+Tab:循環權限模式(含 plan 計畫模式)

**指令怎麼下(範例)**
```
在輸入框直接按 Shift+Tab,反覆按會循環:
default -> acceptEdits -> plan,以及你啟用的 auto / bypassPermissions 等模式
```

**使用情境大綱**
不離開輸入框,用一個快捷鍵在「每次都問」「自動接受編輯」「先計畫不動手」之間切換。

**使用情境範例**
要改一段牽涉廣的程式前,先連按 Shift+Tab 切到 plan 模式讓 Claude 只讀檔提計畫;確認後再切回 acceptEdits 讓它直接改。

---

## Tab / 右方向鍵:接受灰字 prompt 建議

**指令怎麼下(範例)**
```
session 開場與每回合後,輸入列會出現灰字範例建議(取自 git 歷史與對話脈絡)。
按 Tab 或右方向鍵把建議填入,再按 Enter 送出;開始打字即可忽略。
(注意:這與 ! Shell 模式下的 Tab 歷史補全是不同情境。)
```

**使用情境大綱**
懶得手打、想直接採用 Claude 依你近期工作推測的下一步指令時。

**使用情境範例**
剛改完一批 .dtsx,輸入列灰字浮出「summarize the changes I just made」,直接按 Tab 採用、Enter 送出。

---

## Alt+T / Alt+P / Alt+O:切換思考、模型、fast mode

**指令怎麼下(範例)**
```
Alt+T(macOS Option+T):即時開關 extended thinking(對 Fable 5 無效,它一律延伸思考)
Alt+P(macOS Option+P):切換目前 session 的模型
Alt+O(macOS Option+O):開關 fast mode
三者都不會清掉你正在打的 prompt。

macOS 的 Option as Meta 區分:
- 自 v2.1.132 起,Alt+T(Option+T)在 macOS 不需把終端機的 Option 設為 Meta 即可生效。
- Alt+P(Option+P)、Alt+O(Option+O)在 macOS 仍需先把 Option 設為 Meta(iTerm2 設 Esc+、Apple Terminal 勾 Use Option as Meta Key、VS Code 設 terminal.integrated.macOptionIsMeta=true)。
```

**使用情境大綱**
打到一半想調整思考強度、換模型或切快速模式,又不想丟掉手上這段已寫好的 prompt 時的快捷切換。

**使用情境範例**
正在草擬一段複雜重構需求,寫完發現該交給 Opus,按 Alt+P 換模型後直接 Enter,prompt 原封不動;丟出前再按 Alt+T 開延伸思考。

---

## Ctrl+B / Ctrl+T / Ctrl+X Ctrl+K:背景任務控制

**指令怎麼下(範例)**
```
Ctrl+B:把執行中的 Bash 工具或代理移到背景,終端機立刻可繼續用(tmux 使用者要連按兩次)
Ctrl+T:在狀態列開關背景任務清單(一次最多顯示 5 筆)
Ctrl+X Ctrl+K:停止本 session 內所有背景子代理(3 秒內按第二次確認)
之後可用 /tasks 查看背景工作
```

**使用情境大綱**
長時間執行的建置/測試/掃描不想卡住對話時丟背景;要瞄進度用任務清單;跑歪了要全部喊停用緊急煞車鍵。

**使用情境範例**
Claude 跑一個要數分鐘的全量 SSIS 掃描,按 Ctrl+B 丟背景同時問別的問題;用 /batch 開了一堆 worktree 子代理發現方向錯了,連按兩次 Ctrl+X Ctrl+K 全停。

---

## Ctrl+O:切換詳細 transcript 檢視

**指令怎麼下(範例)**
```
按 Ctrl+O 開關 transcript viewer,顯示詳細工具呼叫與參數,並展開預設折成一行的 MCP 呼叫。
檢視器內(fullscreen):? 開說明、{ / } 跳上一/下一則 prompt、[ 倒進終端原生 scrollback 以便搜尋、v 丟到 $EDITOR、q/Esc 離開。
```

**使用情境大綱**
想看 Claude 實際呼叫了哪些工具、傳了什麼參數,或在長對話裡快速翻找某次 prompt 時。

**使用情境範例**
懷疑某次 MCP 查 DB 結果不對,按 Ctrl+O 展開 transcript 看它實際對哪台 server、下了什麼查詢。

---

## Ctrl+R:反向搜尋輸入歷史

**指令怎麼下(範例)**
```
按 Ctrl+R 啟動反向歷史搜尋,輸入關鍵字比對舊 prompt
再按 Ctrl+R 跳上一筆;Ctrl+S 切換範圍(本 session / 本專案 / 全部)
Tab 或 Esc 接受並續編輯,Enter 接受並直接送出
```

**使用情境大綱**
把之前打過的長 prompt 找回來重用,不用重打。

**使用情境範例**
上週下過一長串「掃描 SSIS lineage 並輸出 MD」的指令,按 Ctrl+R 打「lineage」就把它撈回輸入框微調再送。

---

## Ctrl+G:用外部編輯器編寫 prompt

**指令怎麼下(範例)**
```
按 Ctrl+G(或 readline 原生 Ctrl+X Ctrl+E)把目前 prompt 丟到 $EDITOR 編輯,存檔後內容帶回。
在 /config 開「Show last response in external editor」會把上一則回覆以 # 註解附在上方當參考,存檔時自動剝除。
```

**使用情境大綱**
要寫一段很長或結構複雜的 prompt,終端列編輯太痛苦時,轉去慣用編輯器寫好再帶回。

**使用情境範例**
要交給 Claude 一份多段落、含程式片段的重構說明,按 Ctrl+G 在 VS Code 寫完存檔,內容自動回填。

---

## Ctrl+L:重繪終端畫面

**指令怎麼下(範例)**
```
按 Ctrl+L 強制整個終端重繪;輸入與對話歷史都保留。
```

**使用情境大綱**
終端輸出被外部程式、resize 或亂碼弄花時,不必重開 session 即可刷新顯示。

**使用情境範例**
背景指令噴了一堆 stderr 把畫面搞亂,按 Ctrl+L 重繪回乾淨的 prompt 介面。

---

## 多行輸入:Shift+Enter / Ctrl+J / 反斜線

**指令怎麼下(範例)**
```
Shift+Enter:多數現代終端原生支援換行(不送出);VS Code/Cursor/Zed 等需先跑 /terminal-setup
Ctrl+J:任何終端都可插入換行(免設定)
行尾打反斜線再 Enter:通用換行
打完整段再按一次 Enter 送出
```

**使用情境大綱**
要在單則提示裡寫多行(貼程式、分段需求)而不想中途送出時。

**使用情境範例**
想一次給 Claude 三點需求又不想分三則送出,逐行用 Ctrl+J 換行打完再按 Enter 一次送出。

---

## 按住或點按 Space:語音聽寫

**指令怎麼下(範例)**
```
啟用 voice dictation 後,在提示列按住 Space 錄音(放開停止);或先跑 /voice tap 改成點一下切換。
按鍵可在 /voice 設定中重新綁定。
```

**使用情境大綱**
開啟語音聽寫後,用 Space 鍵做語音輸入,把口述轉成提示文字。

**使用情境範例**
手邊在看監控畫面不方便打字,按住 Space 口述「幫我查 NEWDB06 最近一小時的 blocking session」,放開後轉成文字送出。

---

## Vim 編輯模式(/config 開啟,Esc 進 NORMAL)

**指令怎麼下(範例)**
```
在 /config → Editor mode 開啟 vim 模式後,prompt 列支援 vim 操作:
Esc 進 NORMAL,i/a 入 INSERT,h/j/k/l 移動,dd/cc/yy、w/e/b、文字物件 iw/i"/i( 等
NORMAL 模式打 / 等同 Ctrl+R 反向搜尋歷史
```

**使用情境大綱**
習慣 vim 鍵位的人想在 Claude Code 的輸入列用 vim 方式編輯較長的 prompt。

**使用情境範例**
寫到一半要改前面一個字,按 Esc 進 NORMAL,用 b 跳回該字、cw 改掉,再回 INSERT 繼續打。

---

## (常見誤解澄清)只有 ultrathink 是關鍵字,think / think hard 不是

**指令怎麼下(範例)**
```
錯誤期待:以為 think / think hard / think harder 也會像 ultrathink 一樣調高思考,或以為有 /think 斜線指令。
正確做法:目前只有 ultrathink 被辨識為關鍵字(寫在提示任意位置即可,例「ultrathink 重新設計架構」);think、think hard、think more 只是普通文字,不會觸發加深推理。要調深淺改用 /effort 或 Alt+T;也沒有 /think 斜線指令。
```

**使用情境大綱**
釐清兩個常見誤會:一是以為 think 系列字都是關鍵字(其實只有 ultrathink 是),二是以為有 /think 斜線指令(沒有)。

**使用情境範例**
有人打 /think 找不到、或在句中寫 think hard 期待更深推理卻沒效果。正解:單回合加深就用 ultrathink,要整體調整就用 /effort 或 Alt+T。

---

## (常見誤解澄清)打「agent teams」這幾個字不會自動組隊

**指令怎麼下(範例)**
```
錯誤期待:在對話打 agent teams 或「組一個 team」就以為會自動多代理組隊
正確做法:Agent Teams 要先設環境變數 CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1 並重開 session 才會啟用,再用自然語言要隊友;而平時要發動多代理編排是用 ultracode 關鍵字,不是字面打出 agent teams
```

**使用情境大綱**
釐清一個常見誤會:在輸入框打出「agent teams」這串字本身不是觸發詞,不會憑空組出代理團隊。詳見 `03-agent-teams.md`。

**使用情境範例**
有人看到「多代理」就在對話裡打 agent teams 期待自動組隊,結果什麼都沒發生。實際上要先啟用功能、重開 session;要發動編排則用 ultracode。
